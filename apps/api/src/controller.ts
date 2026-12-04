import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpException,
  Inject,
  NotFoundException,
  Param,
  Post,
  Put,
  Req,
  Res,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import type { Request, Response } from "express";
import { memoryStorage } from "multer";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { unlink, writeFile } from "node:fs/promises";
import { z } from "zod";
import { dataDir, secureCookie } from "./config";
import { Store, verifyPassword } from "./store";
import { AuthGuard } from "./auth";
import { projectSchema, profileSchema, sectionSchema } from "./schema";
function parse<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success)
    throw new BadRequestException(
      result.error.issues
        .map(
          (issue) => `${issue.path.join(".") || "Project"}: ${issue.message}`,
        )
        .join(" "),
    );
  return result.data;
}
@Controller("api")
export class ApiController {
  constructor(@Inject(Store) private readonly store: Store) {}
  @Get("health") health() {
    return { ok: true };
  }
  @Get("portfolio") portfolio() {
    return this.store.portfolio();
  }
  @Get("projects/:slug") project(@Param("slug") slug: string) {
    const project = this.store.list().find((project) => project.slug === slug);
    if (!project) throw new NotFoundException();
    return project;
  }
  @Post("auth/login")
  @HttpCode(200)
  async login(
    @Body() body: unknown,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const ip = req.ip || "unknown";
    if (!this.store.attempt(ip))
      throw new HttpException(
        "Too many attempts. Try again in 15 minutes.",
        429,
      );
    const input = parse(
      z.object({
        username: z.string().max(100),
        password: z.string().max(256),
      }),
      body,
    );
    const account = this.store.setting<{ username: string; hash: string }>(
      "admin",
    );
    if (!account)
      throw new HttpException(
        "Admin is not configured. Run npm run setup.",
        503,
      );
    const valid = await verifyPassword(input.password, account.hash);
    if (!valid || input.username !== account.username)
      throw new UnauthorizedException("Incorrect username or password.");
    this.store.clearAttempts(ip);
    if (req.cookies.maxim_session) this.store.logout(req.cookies.maxim_session);
    res.cookie("maxim_session", this.store.createSession(), {
      httpOnly: true,
      secure: secureCookie,
      sameSite: "strict",
      path: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/api`,
      maxAge: 8 * 60 * 60 * 1000,
    });
    return { ok: true };
  }
  @Post("auth/logout")
  @HttpCode(200)
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    if (req.cookies.maxim_session) this.store.logout(req.cookies.maxim_session);
    res.clearCookie("maxim_session", {
      path: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/api`,
      httpOnly: true,
      secure: secureCookie,
      sameSite: "strict",
    });
    return { ok: true };
  }
  @Get("admin")
  @UseGuards(AuthGuard)
  admin(@Res({ passthrough: true }) res: Response) {
    res.setHeader("Cache-Control", "no-store");
    return this.store.portfolio(true);
  }
  @Post("admin/sections")
  @UseGuards(AuthGuard)
  createSection(@Body() body: unknown) {
    return this.store.saveSection(parse(sectionSchema, body));
  }
  @Put("admin/sections/:id")
  @UseGuards(AuthGuard)
  updateSection(@Param("id") id: string, @Body() body: unknown) {
    return this.store.saveSection(parse(sectionSchema, body), id);
  }
  @Post("admin/sections/:id/move")
  @UseGuards(AuthGuard)
  @HttpCode(200)
  moveSection(@Param("id") id: string, @Body() body: unknown) {
    const { direction } = parse(z.object({ direction: z.enum(["up", "down"]) }), body);
    return this.store.moveSection(id, direction);
  }
  @Delete("admin/sections/:id")
  @UseGuards(AuthGuard)
  @HttpCode(204)
  removeSection(@Param("id") id: string) {
    this.store.removeSection(id);
  }
  @Post("admin/projects")
  @UseGuards(AuthGuard)
  create(@Body() body: unknown) {
    return this.store.save(parse(projectSchema, body));
  }
  @Put("admin/projects/:id")
  @UseGuards(AuthGuard)
  update(@Param("id") id: string, @Body() body: unknown) {
    if (!this.store.project(id)) throw new NotFoundException();
    return this.store.save(parse(projectSchema, body), id);
  }
  @Delete("admin/projects/:id")
  @UseGuards(AuthGuard)
  @HttpCode(204)
  remove(@Param("id") id: string) {
    this.store.remove(id);
  }
  @Put("admin/profile")
  @UseGuards(AuthGuard)
  profile(@Body() body: unknown) {
    const profile = parse(profileSchema, body);
    this.store.setSetting("profile", profile);
    return profile;
  }
  @Post("admin/upload")
  @UseGuards(AuthGuard)
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),
      limits: { fileSize: 20 * 1024 * 1024, files: 1 },
    }),
  )
  async upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException("Choose an image.");
    const id = randomUUID();
    const fullPath = join(dataDir, "uploads", `${id}.webp`);
    const thumbPath = join(dataDir, "uploads", `${id}-thumb.webp`);
    let originalPath: string | undefined;
    try {
      const image = sharp(file.buffer, {
        limitInputPixels: 80_000_000,
        animated: false,
      }).rotate();
      const metadata = await image.metadata();
      const format =
        metadata.format === "heif" && metadata.compression === "av1"
          ? "avif"
          : metadata.format;
      if (!["jpeg", "png", "webp", "avif", "gif"].includes(format || ""))
        throw new Error("Unsupported image");
      const extension = format === "jpeg" ? "jpg" : format!;
      originalPath = join(dataDir, "uploads", `${id}.original.${extension}`);
      await writeFile(originalPath, file.buffer, { flag: "wx" });
      const maxWebpDimension = 16383;
      const workingCopy = image.clone();
      if (Math.max(metadata.width, metadata.height) > maxWebpDimension) {
        workingCopy.resize(maxWebpDimension, maxWebpDimension, { fit: "inside", withoutEnlargement: true });
      }
      await workingCopy.webp({ quality: 95 }).toFile(fullPath);
      await image
        .clone()
        .resize(1400, 1050, {
          fit: "cover",
          position: sharp.strategy.attention,
        })
        .webp({ quality: 86 })
        .toFile(thumbPath);
      return this.store.addMedia({
        id,
        url: `/api/media/${id}.original.${extension}`,
        thumb: `/api/media/${id}-thumb.webp`,
        width: metadata.autoOrient.width,
        height: metadata.autoOrient.height,
        alt:
          file.originalname.replace(/\.[^.]+$/, "").slice(0, 300) ||
          "Project image",
      });
    } catch {
      await Promise.allSettled([
        unlink(fullPath),
        unlink(thumbPath),
        ...(originalPath ? [unlink(originalPath)] : []),
      ]);
      throw new BadRequestException(
        "Use a valid JPEG, PNG, WebP, AVIF or GIF under 20 MB and 80 megapixels.",
      );
    }
  }
  @Post("admin/media/:id/crop")
  @UseGuards(AuthGuard)
  async crop(@Param("id") id: string, @Body() body: unknown) {
    if (!/^[a-f0-9-]{36}$/.test(id))
      throw new BadRequestException(
        "Demo artwork cannot be cropped. Upload your own image first.",
      );
    const input = parse(
      z.object({
        auto: z.boolean(),
        x: z.number().min(0).max(1),
        y: z.number().min(0).max(1),
      }),
      body,
    );
    const row = this.store.db
      .prepare("SELECT data FROM media WHERE id = ?")
      .get(id) as { data: string } | undefined;
    if (!row) throw new NotFoundException();
    const media = JSON.parse(row.data);
    let image = sharp(join(dataDir, "uploads", `${id}.webp`));
    if (!input.auto) {
      const metadata = await image.metadata();
      const width = metadata.width!;
      const height = metadata.height!;
      const cropWidth = Math.min(width, Math.round((height * 4) / 3));
      const cropHeight = Math.min(height, Math.round((width * 3) / 4));
      image = image.extract({
        left: Math.round((width - cropWidth) * input.x),
        top: Math.round((height - cropHeight) * input.y),
        width: cropWidth,
        height: cropHeight,
      });
    }
    await image
      .resize(1400, 1050, {
        fit: "cover",
        position: input.auto ? sharp.strategy.attention : "centre",
      })
      .webp({ quality: 86 })
      .toFile(join(dataDir, "uploads", `${id}-thumb.webp`));
    const updated = {
      ...media,
      thumb: `/api/media/${id}-thumb.webp?v=${Date.now()}`,
      thumbnailMode: input.auto ? "auto" : "manual",
      crop: input.auto ? null : { x: input.x, y: input.y },
    };
    this.store.db.transaction(() => {
      this.store.db
        .prepare("UPDATE media SET data = ? WHERE id = ?")
        .run(JSON.stringify(updated), id);
      for (const project of this.store.list(true)) {
        if (project.images.some((image) => image.id === id)) {
          project.images = project.images.map((image) =>
            image.id === id ? { ...updated, alt: image.alt, altRu: image.altRu } : image,
          );
          this.store.db
            .prepare("UPDATE projects SET data = ? WHERE id = ?")
            .run(JSON.stringify(project), project.id);
        }
      }
    })();
    return updated;
  }
  @Post("admin/media/:id/thumbnail")
  @UseGuards(AuthGuard)
  thumbnail(@Param("id") id: string, @Body() body: unknown) {
    const input = parse(z.object({ sourceId: z.string().uuid() }), body);
    const row = this.store.db
      .prepare("SELECT data FROM media WHERE id = ?")
      .get(id) as { data: string } | undefined;
    const sourceRow = this.store.db
      .prepare("SELECT data FROM media WHERE id = ?")
      .get(input.sourceId) as { data: string } | undefined;
    if (!row || !sourceRow) throw new NotFoundException();
    const source = JSON.parse(sourceRow.data);
    const updated = {
      ...JSON.parse(row.data),
      thumb: source.url,
      thumbnailMode: "custom",
      crop: null,
    };
    this.store.db.transaction(() => {
      this.store.db
        .prepare("UPDATE media SET data = ? WHERE id = ?")
        .run(JSON.stringify(updated), id);
      for (const project of this.store.list(true)) {
        if (project.images.some((image) => image.id === id)) {
          project.images = project.images.map((image) =>
            image.id === id ? { ...updated, alt: image.alt, altRu: image.altRu } : image,
          );
          this.store.db
            .prepare("UPDATE projects SET data = ? WHERE id = ?")
            .run(JSON.stringify(project), project.id);
        }
      }
    })();
    return updated;
  }
  @Get("media/:filename")
  media(
    @Param("filename") filename: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const match = filename.match(
      /^([a-f0-9-]{36})(?:-thumb\.webp|\.webp|\.original\.(?:jpg|png|webp|avif|gif))$/,
    );
    if (!match) throw new NotFoundException();
    const id = match[1];
    const isPublic = this.store
      .list()
      .some((project) =>
        project.images.some(
          (image) =>
            image.id === id || image.thumb.startsWith(`/api/media/${id}.`),
        ),
      );
    if (!isPublic && !this.store.session(req.cookies.maxim_session))
      throw new NotFoundException();
    res.setHeader("Cache-Control", "private, no-store");
    res.sendFile(join(dataDir, "uploads", filename), (error) => {
      if (error && !res.headersSent) res.status(404).end();
    });
  }
}
