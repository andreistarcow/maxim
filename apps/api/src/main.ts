import "reflect-metadata";
import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import express from "express";
import { origin } from "./config";
import { ApiController } from "./controller";
import { Store, hashPassword } from "./store";
import { AuthGuard } from "./auth";
@Module({ controllers: [ApiController], providers: [Store, AuthGuard] })
class AppModule {}
async function main() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  app.use(helmet());
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(
    (
      req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (
        !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
        (req.headers["x-requested-with"] !== "MaximAdmin" ||
          (req.headers.origin && req.headers.origin !== origin))
      ) {
        res.status(403).json({ message: "Request origin is not allowed." });
        return;
      }
      next();
    },
  );
  const store = app.get(Store);
  if (!store.setting("admin") && process.env.ADMIN_PASSWORD) {
    if (process.env.ADMIN_PASSWORD.length < 12)
      throw new Error("ADMIN_PASSWORD must contain at least 12 characters.");
    store.setSetting("admin", {
      username: process.env.ADMIN_USERNAME || "maxim",
      hash: await hashPassword(process.env.ADMIN_PASSWORD),
    });
  }
  app.enableShutdownHooks();
  await app.listen(
    Number(process.env.API_PORT || 4000),
    process.env.API_HOST || "127.0.0.1",
  );
}
main().catch((error) => {
  console.error(error);
  process.exit(1);
});
