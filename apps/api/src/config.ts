import { resolve } from "node:path";
import { config } from "dotenv";
config({ path: resolve(__dirname, "../../../.env"), quiet: true });
export const dataDir = resolve(
  process.env.DATA_DIR || resolve(__dirname, "../../../data"),
);
export const origin = process.env.APP_ORIGIN || "http://localhost:3000";
export const secureCookie = origin.startsWith("https://");
