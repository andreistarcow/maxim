import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import {
  createHash,
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { dataDir } from "./config";
import type { Media, Profile, Project, ProjectInput, Section, SectionInput } from "./schema";
const derive = promisify(scrypt);
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = (await derive(password, salt, 64)) as Buffer;
  return `${salt}:${hash.toString("hex")}`;
}
export async function verifyPassword(password: string, stored: string) {
  const [salt, value] = stored.split(":");
  const hash = (await derive(password, salt, 64)) as Buffer;
  const expected = Buffer.from(value, "hex");
  return expected.length === hash.length && timingSafeEqual(hash, expected);
}
export const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
function defaultSections(threeD: string[] = []): Section[] {
  return [
    { id: "3d-work", title: "3D work", titleRu: "3D-работы", projectIds: threeD },
    { id: "fdm-printing", title: "FDM printing", titleRu: "FDM-печать", projectIds: [] },
    { id: "amazon", title: "Amazon", titleRu: "Амазон", projectIds: [] },
  ];
}
function sectionIndex(sections: Section[], id: string) {
  const index = sections.findIndex(section => section.id === id);
  if (index < 0) throw new NotFoundException();
  return index;
}
@Injectable()
export class Store {
  readonly db: Database.Database;
  constructor() {
    mkdirSync(join(dataDir, "uploads"), { recursive: true });
    this.db = new Database(join(dataDir, "portfolio.sqlite"));
    this.db.pragma("journal_mode = WAL");
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, data TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS media (id TEXT PRIMARY KEY, data TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, data TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS attempts (ip TEXT PRIMARY KEY, count INTEGER NOT NULL, reset INTEGER NOT NULL);
    `);
    if (!this.setting("profile"))
      this.setSetting("profile", {
        name: "Maxim Presnov",
        headline: "Ideas into images.",
        intro:
          "Graphic designer exploring identity, dimension, and the space in between.",
        about:
          "I’m Maxim, a multidisciplinary graphic designer. I work across visual identities, 3D imagery, pixel art, and digital experiences. Different tools, one intention: make something worth looking at.",
        ru: {
          name: "Максим Преснов",
          headline: "Идеи в образах.",
          intro: "Графический дизайнер. Работаю с айдентикой, 3D и цифровой графикой.",
          about: "Я Максим, графический дизайнер. Работаю с айдентикой, 3D, пиксельной графикой и цифровым дизайном. Подбираю форму под идею и довожу её до готовой работы.",
        },
        email: "",
        availability: "",
        behance: "",
        dribbble: "",
      });
    this.initializeSections();
  }
  setting<T = unknown>(key: string): T | undefined {
    const row = this.db
      .prepare("SELECT data FROM settings WHERE key = ?")
      .get(key) as { data: string } | undefined;
    return row ? JSON.parse(row.data) : undefined;
  }
  setSetting(key: string, value: unknown) {
    this.db
      .prepare("INSERT OR REPLACE INTO settings VALUES (?, ?)")
      .run(key, JSON.stringify(value));
  }
  initializeSections() {
    this.db.transaction(() => {
      if (this.setting("sections") !== undefined) return;
      const projects = this.list(true);
      if (!projects.length) return;
      const demos = projects.filter(project =>
        project.demo && project.category === "3D & Art direction" &&
        project.images.some(image => image.id === `demo-${project.slug}`),
      );
      this.setSetting("sections", defaultSections(demos.map(project => project.id)));
    }).immediate();
  }
  sections(): Section[] {
    return this.setting<Section[]>("sections") ?? defaultSections();
  }
  portfolio(all = false) {
    const projects = this.list(all);
    const visible = new Set(projects.map(project => project.id));
    const sections = this.sections().map(section => ({
      ...section,
      projectIds: section.projectIds.filter(id => visible.has(id)),
    }));
    return { projects, profile: this.profile(), sections };
  }
  private updateSections<T>(change: (sections: Section[]) => T): T {
    return this.db.transaction(() => {
      const sections = this.sections();
      const result = change(sections);
      this.setSetting("sections", sections);
      return result;
    }).immediate();
  }
  saveSection(input: SectionInput, id?: string): Section {
    return this.updateSections(sections => {
      const index = id === undefined ? sections.length : sectionIndex(sections, id);
      const exists = this.db.prepare("SELECT 1 FROM projects WHERE id = ?");
      if (input.projectIds.some(projectId => !exists.get(projectId)))
        throw new BadRequestException("A selected project no longer exists.");
      const section = { ...input, id: id ?? randomUUID() };
      sections[index] = section;
      return section;
    });
  }
  moveSection(id: string, direction: "up" | "down"): Section[] {
    return this.updateSections(sections => {
      const from = sectionIndex(sections, id);
      const to = from + (direction === "up" ? -1 : 1);
      if (to >= 0 && to < sections.length)
        [sections[from], sections[to]] = [sections[to], sections[from]];
      return sections;
    });
  }
  removeSection(id: string) {
    this.updateSections(sections => sections.splice(sectionIndex(sections, id), 1));
  }
  list(all = false): Project[] {
    return (
      this.db.prepare("SELECT data FROM projects").all() as { data: string }[]
    )
      .map((row) => JSON.parse(row.data) as Project)
      .filter((project) => all || project.published)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  project(id: string) {
    return this.list(true).find((project) => project.id === id);
  }
  save(input: ProjectInput, id: string = randomUUID()): Project {
    const previous = this.project(id);
    const images = input.images.map((image) => {
      const row = this.db
        .prepare("SELECT data FROM media WHERE id = ?")
        .get(image.id) as { data: string } | undefined;
      if (!row)
        throw new BadRequestException(
          "An image no longer exists. Upload it again.",
        );
      return { ...JSON.parse(row.data), alt: image.alt, altRu: image.altRu } as Media;
    });
    const now = new Date().toISOString();
    const project = {
      ...input,
      id,
      images,
      createdAt: previous?.createdAt || now,
      updatedAt: now,
    };
    try {
      this.db
        .prepare(
          "INSERT INTO projects VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, data=excluded.data",
        )
        .run(id, input.slug, JSON.stringify(project));
    } catch (error) {
      if ((error as { code?: string }).code === "SQLITE_CONSTRAINT_UNIQUE")
        throw new ConflictException(
          "This URL is already used by another project.",
        );
      throw error;
    }
    return project;
  }
  remove(id: string) {
    this.updateSections(sections => {
      if (!this.db.prepare("DELETE FROM projects WHERE id = ?").run(id).changes)
        throw new NotFoundException();
      for (const section of sections)
        section.projectIds = section.projectIds.filter(projectId => projectId !== id);
    });
  }
  addMedia(media: Media) {
    this.db
      .prepare("INSERT INTO media VALUES (?, ?)")
      .run(media.id, JSON.stringify(media));
    return media;
  }
  session(token?: string) {
    if (!token) return false;
    return !!this.db
      .prepare("SELECT token FROM sessions WHERE token = ? AND expires > ?")
      .get(digest(token), Date.now());
  }
  createSession() {
    this.db.prepare("DELETE FROM sessions WHERE expires <= ?").run(Date.now());
    const token = randomBytes(32).toString("hex");
    this.db
      .prepare("INSERT INTO sessions VALUES (?, ?)")
      .run(digest(token), Date.now() + 8 * 60 * 60 * 1000);
    return token;
  }
  logout(token: string) {
    this.db.prepare("DELETE FROM sessions WHERE token = ?").run(digest(token));
  }
  attempt(ip: string) {
    const now = Date.now();
    this.db.prepare("DELETE FROM attempts WHERE reset <= ?").run(now);
    const row = this.db
      .prepare("SELECT count FROM attempts WHERE ip = ?")
      .get(ip) as { count: number } | undefined;
    if (row && row.count >= 10) return false;
    this.db
      .prepare(
        "INSERT INTO attempts VALUES (?, 1, ?) ON CONFLICT(ip) DO UPDATE SET count = count + 1",
      )
      .run(ip, now + 15 * 60 * 1000);
    return true;
  }
  clearAttempts(ip: string) {
    this.db.prepare("DELETE FROM attempts WHERE ip = ?").run(ip);
  }
  profile() {
    return this.setting<Profile>("profile")!;
  }
}
