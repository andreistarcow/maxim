import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { spawn, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import sharp from "sharp";
import type { Section } from "./schema";
const port = 14567;
const base = `http://127.0.0.1:${port}/api`;
const password = randomBytes(24).toString("hex");
let directory: string;
let child: ChildProcess;
let cookie = "";
let logs = "";
async function start() {
  child = spawn(
    process.execPath,
    [
      resolve("node_modules/tsx/dist/cli.mjs"),
      "--tsconfig",
      "apps/api/tsconfig.json",
      "apps/api/src/main.ts",
    ],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        API_PORT: String(port),
        API_HOST: "127.0.0.1",
        DATA_DIR: directory,
        ADMIN_USERNAME: "test-admin",
        ADMIN_PASSWORD: password,
        APP_ORIGIN: "http://localhost:3000",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  child.stdout?.on("data", (data) => {
    logs += String(data);
  });
  child.stderr?.on("data", (data) => {
    logs += String(data);
  });
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      if ((await fetch(`${base}/health`)).ok) return;
    } catch {}
    if (child.exitCode !== null) throw new Error(logs);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`API did not start: ${logs}`);
}
async function stop() {
  if (child && child.exitCode === null) {
    child.kill("SIGTERM");
    await new Promise((resolve) => child.once("exit", resolve));
  }
}
async function request(
  path: string,
  method = "GET",
  body?: unknown,
  authenticated = true,
) {
  return fetch(`${base}/${path}`, {
    method,
    headers: {
      "X-Requested-With": "MaximAdmin",
      Origin: "http://localhost:3000",
      ...(body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(authenticated ? { Cookie: cookie } : {}),
    },
    body:
      body instanceof FormData
        ? body
        : body === undefined
          ? undefined
          : JSON.stringify(body),
  });
}
async function upload(buffer: Buffer, name = "portrait.png") {
  const form = new FormData();
  form.append(
    "file",
    new Blob([new Uint8Array(buffer)], { type: "image/png" }),
    name,
  );
  const response = await request("admin/upload", "POST", form);
  assert.equal(response.status, 201);
  return response.json();
}
before(async () => {
  directory = await mkdtemp(join(tmpdir(), "maxim-test-"));
  await start();
});
after(async () => {
  await stop();
  if (directory) await rm(directory, { recursive: true, force: true });
});
test("portfolio upload, publishing, privacy and session lifecycle", async (t) => {
  let image: {
    id: string;
    url: string;
    thumb: string;
    width: number;
    height: number;
  };
  let thumbnail: typeof image;
  let section: Section;
  let project: {
    id: string;
    images: { thumb: string; thumbnailMode?: string }[];
  };
  const input = {
    title: "Portrait test",
    slug: "portrait-test",
    category: "Pixel art",
    year: "2026",
    summary: "A complete composition.",
    description: "This image must retain every edge in full view.",
    role: "Designer",
    tools: "Test fixture",
    published: false,
    demo: false,
    images: [] as { id: string; alt: string }[],
  };
  await t.test(
    "rejects unauthenticated writes and cross-origin requests",
    async () => {
      assert.equal(
        (await request("admin", "GET", undefined, false)).status,
        401,
      );
      assert.equal(
        (await request("admin/projects", "POST", input, false)).status,
        401,
      );
      for (const [path, method] of [
        ["admin/sections", "POST"],
        ["admin/sections/amazon", "PUT"],
        ["admin/sections/amazon/move", "POST"],
        ["admin/sections/amazon", "DELETE"],
      ])
        assert.equal((await request(path, method, undefined, false)).status, 401);
      assert.equal(
        (
          await fetch(`${base}/auth/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Requested-With": "MaximAdmin",
              Origin: "https://other.example",
            },
            body: JSON.stringify({ username: "test-admin", password }),
          })
        ).status,
        403,
      );
      assert.equal(
        (
          await fetch(`${base}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{}",
          })
        ).status,
        403,
      );
    },
  );
  await t.test(
    "sets an HTTP-only session and rejects bad credentials",
    async () => {
      assert.equal(
        (
          await request(
            "auth/login",
            "POST",
            { username: "test-admin", password: "bad-password" },
            false,
          )
        ).status,
        401,
      );
      const response = await request(
        "auth/login",
        "POST",
        { username: "test-admin", password },
        false,
      );
      assert.equal(response.status, 200);
      const setCookie = response.headers.get("set-cookie")!;
      assert.match(setCookie, /HttpOnly/i);
      assert.match(setCookie, /SameSite=Strict/i);
      cookie = setCookie.split(";")[0];
      assert.equal((await request("admin")).status, 200);
    },
  );
  await t.test("rejects invalid images and oversized uploads", async () => {
    const form = new FormData();
    form.append("file", new Blob(["not an image"]), "fake.png");
    assert.equal((await request("admin/upload", "POST", form)).status, 400);
    const big = new FormData();
    big.append("file", new Blob([new Uint8Array(21 * 1024 * 1024)]), "big.png");
    assert.equal((await request("admin/upload", "POST", big)).status, 413);
    const svg = new FormData();
    svg.append(
      "file",
      new Blob([
        '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>',
      ]),
      "vector.svg",
    );
    assert.equal((await request("admin/upload", "POST", svg)).status, 400);
  });
  await t.test(
    "generates a 4:3 thumbnail and preserves the full portrait dimensions",
    async () => {
      const portrait = await sharp({
        create: {
          width: 600,
          height: 1000,
          channels: 3,
          background: "#ee5533",
        },
      })
        .png()
        .toBuffer();
      image = await upload(portrait);
      assert.equal(image.width, 600);
      assert.equal(image.height, 1000);
      const original = Buffer.from(
        await (await request(image.url.replace("/api/", ""))).arrayBuffer(),
      );
      assert.deepEqual(original, portrait);
      const thumbResponse = await request(image.thumb.replace("/api/", ""));
      const metadata = await sharp(
        Buffer.from(await thumbResponse.arrayBuffer()),
      ).metadata();
      assert.equal(metadata.width, 1400);
      assert.equal(metadata.height, 1050);
      assert.equal(
        (await request(image.url.replace("/api/", ""), "GET", undefined, false))
          .status,
        404,
      );
      input.images = [
        { id: image.id, alt: "An orange portrait with every edge intact" },
      ];
    },
  );
  await t.test(
    "accepts AVIF originals without changing their bytes",
    async () => {
      const avif = await sharp({
        create: { width: 120, height: 80, channels: 3, background: "#4466ee" },
      })
        .avif()
        .toBuffer();
      const uploaded = await upload(avif, "sample.avif");
      assert.match(uploaded.url, /\.original\.avif$/);
      assert.deepEqual(
        Buffer.from(
          await (
            await request(uploaded.url.replace("/api/", ""))
          ).arrayBuffer(),
        ),
        avif,
      );
    },
  );
  await t.test("preserves long design sheets and generates editable previews", async () => {
    const sheet = await sharp({
      create: { width: 512, height: 20000, channels: 3, background: "#dde1ea" },
    }).png().toBuffer();
    const media = await upload(sheet, "listing.png");
    assert.deepEqual([media.width, media.height], [512, 20000]);
    const original = await request(media.url.slice("/api/".length));
    assert.deepEqual(Buffer.from(await original.arrayBuffer()), sheet);
    const crop = await request(`admin/media/${media.id}/crop`, "POST", { auto: false, x: 0.5, y: 1 });
    assert.equal(crop.status, 201);
    const preview = await request((await crop.json()).thumb.slice("/api/".length));
    const metadata = await sharp(Buffer.from(await preview.arrayBuffer())).metadata();
    assert.deepEqual([metadata.width, metadata.height], [1400, 1050]);
  });
  await t.test("keeps drafts and their images private", async () => {
    const response = await request("admin/projects", "POST", input);
    assert.equal(response.status, 201);
    project = await response.json();
    assert.equal(
      (await request("portfolio", "GET", undefined, false)).status,
      200,
    );
    assert.equal(
      (await (await request("portfolio", "GET", undefined, false)).json())
        .projects.length,
      0,
    );
    assert.equal(
      (await request("projects/portrait-test", "GET", undefined, false)).status,
      404,
    );
  });
  await t.test("curates bilingual sections without disclosing draft memberships", async () => {
    const defaults: Section[] = (await (await request("admin")).json()).sections;
    assert.deepEqual(defaults.map(item => item.titleRu), ["3D-работы", "FDM-печать", "Амазон"]);
    const input = { title: "Print", titleRu: "Печать", projectIds: [project.id] };
    const created = await request("admin/sections", "POST", input);
    assert.equal(created.status, 201);
    section = await created.json();
    assert.deepEqual(section, { ...input, id: section.id });
    const path = `admin/sections/${section.id}`;
    const updated = await request(path, "PUT", { ...input, title: "Print series", titleRu: "" });
    assert.equal(updated.status, 200);
    section = await updated.json();
    for (const invalid of [{ title: " " }, { projectIds: ["missing"] }, { projectIds: [project.id, project.id] }])
      assert.equal((await request(path, "PUT", { ...input, ...invalid })).status, 400);
    const moved = await request(`${path}/move`, "POST", { direction: "up" });
    assert.equal(moved.status, 200);
    assert.equal((await moved.json())[2].id, section.id);
    const movedBack = await request(`${path}/move`, "POST", { direction: "down" });
    assert.equal((await movedBack.json())[3].id, section.id);
    const visible: Section[] = (await (await request("portfolio")).json()).sections;
    assert.deepEqual(visible[3], { ...section, projectIds: [] });
    const other = await (await request("admin/sections", "POST", section)).json();
    assert.deepEqual(other.projectIds, section.projectIds);
    assert.equal((await request(`admin/sections/${other.id}`, "DELETE")).status, 204);
    assert.equal((await request("admin/sections/amazon", "DELETE")).status, 204);
    assert.equal((await request("admin/sections/amazon", "PUT", input)).status, 404);
    assert.equal((await request("admin/sections/amazon/move", "POST", { direction: "up" })).status, 404);
    assert.equal((await request("admin/sections/amazon", "DELETE")).status, 404);
  });
  await t.test(
    "validates publishing, slug uniqueness and media references",
    async () => {
      assert.equal(
        (
          await request("admin/projects", "POST", {
            ...input,
            slug: "invalid-publish",
            published: true,
            images: [],
          })
        ).status,
        400,
      );
      assert.equal(
        (await request("admin/projects", "POST", input)).status,
        409,
      );
      assert.equal(
        (
          await request("admin/projects", "POST", {
            ...input,
            slug: "bad-media",
            images: [{ id: "missing", alt: "Unknown" }],
          })
        ).status,
        400,
      );
      assert.equal(
        (await request("admin/profile", "PUT", { name: "Maxim" })).status,
        400,
      );
    },
  );
  await t.test(
    "adjusts the crop without changing full image geometry",
    async () => {
      const response = await request(`admin/media/${image.id}/crop`, "POST", {
        auto: false,
        x: 0.2,
        y: 0.9,
      });
      assert.equal(response.status, 201);
      const updated = await response.json();
      assert.deepEqual(updated.crop, { x: 0.2, y: 0.9 });
      assert.equal(updated.width, 600);
      assert.equal(updated.height, 1000);
      assert.equal(
        (
          await request(`admin/media/${image.id}/crop`, "POST", {
            auto: false,
            x: 2,
            y: 0.5,
          })
        ).status,
        400,
      );
    },
  );
  await t.test(
    "accepts a separate custom thumbnail without cropping it",
    async () => {
      thumbnail = await upload(
        await sharp({
          create: {
            width: 1100,
            height: 400,
            channels: 3,
            background: "#22cc55",
          },
        })
          .png()
          .toBuffer(),
        "custom.png",
      );
      const response = await request(
        `admin/media/${image.id}/thumbnail`,
        "POST",
        { sourceId: thumbnail.id },
      );
      assert.equal(response.status, 201);
      const custom = await response.json();
      assert.equal(custom.thumb, thumbnail.url);
      assert.equal(custom.thumbnailMode, "custom");
      const metadata = await sharp(
        Buffer.from(
          await (
            await request(custom.thumb.replace("/api/", ""))
          ).arrayBuffer(),
        ),
      ).metadata();
      assert.equal(metadata.width, 1100);
      assert.equal(metadata.height, 400);
      assert.equal(
        (
          await request(
            thumbnail.url.replace("/api/", ""),
            "GET",
            undefined,
            false,
          )
        ).status,
        404,
      );
    },
  );
  await t.test("publishes the project and its custom thumbnail", async () => {
    const response = await request(`admin/projects/${project.id}`, "PUT", {
      ...input,
      published: true,
    });
    assert.equal(response.status, 200);
    const published = await (
      await request("projects/portrait-test", "GET", undefined, false)
    ).json();
    const translated = await request(`admin/projects/${project.id}`, "PUT", {
      ...input,
      published: true,
      ru: { title: "Тестовый проект", summary: "Краткое описание" },
      images: input.images.map(image => ({...image, altRu: "Описание оригинала"})),
    });
    assert.equal(translated.status, 200);
    const localized = await (await request("projects/portrait-test", "GET", undefined, false)).json();
    assert.equal(localized.ru.title, "Тестовый проект");
    assert.equal(localized.images[0].altRu, "Описание оригинала");
    assert.equal(published.images[0].thumbnailMode, "custom");
    assert.equal(
      (await request(image.url.replace("/api/", ""), "GET", undefined, false))
        .status,
      200,
    );
    assert.equal(
      (
        await request(
          thumbnail.url.replace("/api/", ""),
          "GET",
          undefined,
          false,
        )
      ).status,
      200,
    );
  });
  await t.test(
    "persists work and sessions through an API restart",
    async () => {
      await stop();
      await start();
      assert.equal((await request("admin")).status, 200);
      const sections: Section[] = (await (await request("portfolio")).json()).sections;
      assert.deepEqual(sections.map(item => item.id), ["3d-work", "fdm-printing", section.id]);
      assert.deepEqual(sections[2], section);
      assert.equal(
        (await request("projects/portrait-test", "GET", undefined, false))
          .status,
        200,
      );
    },
  );
  await t.test(
    "unpublishing revokes public access to full images and custom thumbnails",
    async () => {
      assert.equal(
        (await request(`admin/projects/${project.id}`, "PUT", input)).status,
        200,
      );
      assert.deepEqual((await (await request("portfolio")).json()).sections[2].projectIds, []);
      assert.deepEqual((await (await request("admin")).json()).sections[2].projectIds, [project.id]);
      assert.equal(
        (await request(image.url.replace("/api/", ""), "GET", undefined, false))
          .status,
        404,
      );
      assert.equal(
        (
          await request(
            thumbnail.url.replace("/api/", ""),
            "GET",
            undefined,
            false,
          )
        ).status,
        404,
      );
      assert.equal(
        (await request(`admin/projects/${project.id}`, "DELETE")).status,
        204,
      );
      const remaining = await request(`admin/sections/${section.id}/move`, "POST", { direction: "down" });
      assert.deepEqual((await remaining.json())[2].projectIds, []);
      assert.equal(
        (await request(`admin/projects/${project.id}`, "PUT", input)).status,
        404,
      );
    },
  );
  await t.test(
    "invalidates sessions on logout and throttles repeated failures",
    async () => {
      assert.equal((await request("auth/logout", "POST")).status, 200);
      assert.equal((await request("admin")).status, 401);
      for (let i = 0; i < 10; i++)
        assert.equal(
          (
            await request(
              "auth/login",
              "POST",
              { username: "test-admin", password: "wrong" },
              false,
            )
          ).status,
          401,
        );
      assert.equal(
        (
          await request(
            "auth/login",
            "POST",
            { username: "test-admin", password: "wrong" },
            false,
          )
        ).status,
        429,
      );
    },
  );
});
