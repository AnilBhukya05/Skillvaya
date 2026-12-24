// Run only against your own development database while npm run server is running.
// Creates a temporary test account, exercises real account persistence, then deletes it.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
const api = "http://localhost:4000/api";
const email = "test-" + randomBytes(6).toString("hex") + "@skillvaya.test";
const password = "Sv!" + randomBytes(14).toString("base64url");
let token;
async function request(path, method = "GET", body, bearer, expected = 200) {
  const response = await fetch(api + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(bearer ? { Authorization: "Bearer " + bearer } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data = await response.json();
  assert.equal(response.status, expected, JSON.stringify(data));
  return data;
}
try {
  const health = await request("/health");
  assert.equal(health.database, "connected");
  const registered = await request(
    "/auth/register",
    "POST",
    { name: "Integration Test", email, password },
    undefined,
    201,
  );
  token = registered.token;
  await request(
    "/auth/login",
    "POST",
    { email, password: "wrong-password" },
    undefined,
    401,
  );
  const loggedIn = await request("/auth/login", "POST", { email, password });
  token = loggedIn.token;
  await request("/me", "GET", undefined, undefined, 401);
  const profile = await request("/me", "GET", undefined, token);
  assert.equal(profile.profile.email, email);
  assert.equal(profile.plan, null);
  const { plan } = await request(
    "/roadmaps",
    "POST",
    { roleId: "frontend", hours: 8, known: [], preference: "Mixed" },
    token,
    201,
  );
  await request(
    "/roadmaps/" + plan.id + "/modules/web",
    "PATCH",
    { status: "completed" },
    token,
  );
  await request("/bookmarks", "POST", { id: "frontend:web" }, token);
  const reLogin = await request("/auth/login", "POST", { email, password });
  token = reLogin.token;
  const saved = await request("/me", "GET", undefined, token);
  assert.equal(
    saved.plan.steps.find((s) => s.id === "web").status,
    "completed",
  );
  assert(saved.bookmarks.includes("frontend:web"));
  await request("/me", "DELETE", undefined, token);
  await request("/me", "GET", undefined, token, 401);
  token = undefined;
  console.log(
    "PASS: database, signup, invalid password, login, route protection, roadmap, progress, bookmarks, persistence and account deletion.",
  );
} catch (error) {
  console.error("Live integration check failed:", error.message);
  process.exitCode = 1;
} finally {
  if (token) {
    try {
      await request("/me", "DELETE", undefined, token);
    } catch {
      console.warn(
        "Temporary test account cleanup could not be confirmed. Check the test database.",
      );
    }
  }
}
