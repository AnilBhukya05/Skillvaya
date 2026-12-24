import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createPlan, changeStatus, progressOf } from "../data/planner.mjs";
const read = (n) =>
  JSON.parse(fs.readFileSync(new URL("../data/" + n, import.meta.url), "utf8"));
const roles = read("catalog.json"),
  quizzes = read("practice.json");
test("career ids and modules are unique, all paths have real resource URLs and projects", () => {
  const roleIds = new Set(roles.map((r) => r.id));
  assert.equal(roleIds.size, roles.length);
  for (const role of roles) {
    assert(role.modules.length >= 5);
    assert(role.projects.length >= 1);
    assert.equal(
      new Set(role.modules.map((m) => m.id)).size,
      role.modules.length,
    );
    for (const m of role.modules) {
      assert.equal(new URL(m.url).protocol, "https:");
      assert(m.objective && m.exercise && m.resource && m.hours > 0);
      const quiz = quizzes[role.id + ":" + m.id];
      assert(
        quiz &&
          quiz.options.length === 3 &&
          Number.isInteger(quiz.answer) &&
          quiz.answer >= 0 &&
          quiz.answer < quiz.options.length,
      );
    }
    for (const p of role.projects) assert(p.criteria.length >= 3);
  }
});
test("all career paths support full completion in sequence", () => {
  for (const role of roles) {
    let plan = createPlan(role, 8);
    for (const step of plan.steps)
      plan = changeStatus(plan, step.id, "completed");
    assert.equal(progressOf(plan).percent, 100);
  }
});
test("existing role ids and module ids remain stable for database migration", () => {
  for (const id of ["frontend", "backend", "data", "design"])
    assert(roles.some((r) => r.id === id));
  assert(
    roles.find((r) => r.id === "frontend").modules.some((m) => m.id === "web"),
  );
});
test("frontend mirror matches authoritative backend data", () => {
  for (const f of ["catalog.json", "practice.json", "planner.mjs"]) {
    const left = fs.readFileSync(new URL("../data/" + f, import.meta.url));
    const right = fs.readFileSync(
      new URL("../../frontend/src/data/" + f, import.meta.url),
    );
    assert(left.equals(right), f);
  }
});
