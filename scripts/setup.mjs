import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync, chmodSync } from "node:fs";
if (existsSync(".env")) {
  console.log(".env already exists. Existing credentials were preserved.");
} else {
  const password = randomBytes(24).toString("base64url");
  writeFileSync(
    ".env",
    `APP_ORIGIN=http://localhost:3000\nAPI_URL=http://127.0.0.1:4000\nADMIN_USERNAME=maxim\nADMIN_PASSWORD=${password}\n`,
    { mode: 0o600 },
  );
  chmodSync(".env", 0o600);
  console.log(
    "Created .env with a unique admin password. Open .env locally to retrieve it.",
  );
}
