import { Store, hashPassword } from "./store";
async function reset() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 12)
    throw new Error(
      "Set ADMIN_PASSWORD in .env to a unique password with at least 12 characters.",
    );
  const store = new Store();
  store.setSetting("admin", {
    username: process.env.ADMIN_USERNAME || "maxim",
    hash: await hashPassword(password),
  });
  store.db.prepare("DELETE FROM sessions").run();
  store.db.close();
  console.log("Admin password updated. All sessions have been signed out.");
}
reset().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
