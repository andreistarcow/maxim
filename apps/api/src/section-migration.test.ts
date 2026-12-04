import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import Database from "better-sqlite3";
import type { Section } from "./schema";

test("seeds sections on fresh and existing installations and respects later edits", () => {
  const directory = mkdtempSync(join(tmpdir(), "maxim-sections-"));
  const db = new Database(join(directory, "portfolio.sqlite"));
  const seed = (...args: string[]) => execFileSync(process.execPath, [
    resolve("node_modules/tsx/dist/cli.mjs"), "--tsconfig", "apps/api/tsconfig.json",
    "apps/api/src/seed.ts", ...args,
  ], { env: { ...process.env, DATA_DIR: directory } });
  const sections = (): Section[] => JSON.parse(
    db.prepare("SELECT data FROM settings WHERE key = 'sections'").pluck().get() as string,
  );
  try {
    seed();
    const ids = db.prepare(
      "SELECT id FROM projects WHERE json_extract(data, '$.category') = ? ORDER BY json_extract(data, '$.createdAt') DESC",
    ).pluck().all("3D & Art direction");
    assert.equal(ids.length, 3);
    assert.deepEqual(sections()[0].projectIds, ids);
    db.prepare("DELETE FROM settings WHERE key = 'sections'").run();
    db.prepare("DELETE FROM projects WHERE id = ?").run(ids[0]);
    seed("--translate-existing");
    assert.deepEqual(sections()[0].projectIds, ids.slice(1));
    const curated = [ { ...sections()[0], title: "Objects", projectIds: [] } ];
    db.prepare("UPDATE settings SET data = ? WHERE key = 'sections'").run(JSON.stringify(curated));
    seed("--translate-existing");
    assert.deepEqual(sections(), curated);
  } finally {
    db.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
