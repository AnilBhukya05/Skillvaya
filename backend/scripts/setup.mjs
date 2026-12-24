import { writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (existsSync(".env")) {
  console.log("Existing .env preserved.");
} else {
  writeFileSync(
    ".env",
    `MONGODB_URI=mongodb://127.0.0.1:27017/skillvaya\nJWT_SECRET=${randomBytes(48).toString("hex")}\nCLIENT_ORIGIN=http://localhost:5173\nPORT=4000\n`,
    { mode: 0o600 },
  );
  console.log(
    "Created backend/.env with local MongoDB and a unique JWT secret.",
  );
}
