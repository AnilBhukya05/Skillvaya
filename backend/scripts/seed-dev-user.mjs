// Optional: creates a real local test account by calling the running API.
// No fixed password is stored in the source or printed until registration succeeds.
import { randomBytes } from "node:crypto";

const email = "demo@skillvaya.test";
const password = "Sv!" + randomBytes(14).toString("base64url");
try {
  const response = await fetch("http://localhost:4000/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Skillvaya Test Learner", email, password }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Registration failed");
  console.log("Development account created in the configured database.");
  console.log("Email: " + email);
  console.log("Password: " + password);
  console.log(
    "Save these credentials privately. This script will not overwrite the account.",
  );
} catch (error) {
  console.error("Could not create the test account: " + error.message);
  console.error(
    "Start the local backend first. If the account exists, use your saved credentials or register a different email.",
  );
  process.exitCode = 1;
}
