import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { resolve } from "node:path";
if (existsSync(".env")) loadEnvFile(".env");
const children = [
  spawn(process.execPath, ["dist/main.js"], {
    cwd: resolve("apps/api"),
    stdio: "inherit",
    env: process.env,
  }),
  spawn(
    process.execPath,
    [resolve("node_modules/next/dist/bin/next"), "start", "--port", "3000"],
    { cwd: resolve("apps/web"), stdio: "inherit", env: process.env },
  ),
];
let stopping = false;
const stop = (code = 0) => {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill("SIGTERM");
  process.exitCode = code;
};
for (const child of children) {
  child.on("error", () => stop(1));
  child.on("exit", (code) => stop(code || 0));
}
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
