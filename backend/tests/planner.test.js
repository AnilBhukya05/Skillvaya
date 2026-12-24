import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  createPlan,
  progressOf,
  isEligible,
  changeStatus,
  orderModules,
} from "../data/planner.mjs";
const roles = JSON.parse(
  fs.readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"),
);
test("every curriculum has a valid ordered plan", () => {
  for (const role of roles) {
    const p = createPlan(role, 8, [], "Mixed");
    assert.equal(p.steps.length, role.modules.length);
    assert.equal(progressOf(p).percent, 0);
    assert.ok(isEligible(p, p.steps[0]));
    assert.equal(isEligible(p, p.steps[1]), false);
  }
});
test("progress changes and prerequisites are enforced", () => {
  let p = createPlan(roles[0], 8);
  assert.throws(() => changeStatus(p, p.steps[1].id, "completed"));
  p = changeStatus(p, p.steps[0].id, "completed");
  assert.equal(progressOf(p).completed, 1);
  assert.ok(isEligible(p, p.steps[1]));
  assert.equal(progressOf(p).remaining, 128);
});
test("prior knowledge is review, not completion; restored effort is original", () => {
  const m = roles[0].modules[0];
  let p = createPlan(roles[0], 8, [m.id]);
  assert.equal(p.steps[0].status, "review");
  assert.equal(progressOf(p).completed, 0);
  assert.ok(isEligible(p, p.steps[1]));
  p = changeStatus(p, m.id, "not-started");
  assert.equal(p.steps[0].effort, m.hours);
  assert.equal(p.steps[0].status, "not-started");
});
test("rescheduling preserves completed work", () => {
  let p = createPlan(roles[0], 8);
  p = changeStatus(p, p.steps[0].id, "completed");
  const next = createPlan(roles[0], 12, [], "Mixed", p);
  assert.equal(next.steps[0].status, "completed");
  assert.equal(next.id, p.id);
  assert.equal(next.hours, 12);
});
test("invalid timing and cyclic or missing prerequisites are rejected", () => {
  assert.throws(() => createPlan(roles[0], 0));
  assert.throws(() =>
    orderModules([
      { id: "a", prerequisites: ["b"] },
      { id: "b", prerequisites: ["a"] },
    ]),
  );
  assert.throws(() => orderModules([{ id: "a", prerequisites: ["missing"] }]));
});
test("review cannot skip an unmet transitive prerequisite", () => {
  const r = roles[0];
  let p = createPlan(r, 8, [r.modules[1].id]);
  assert.equal(isEligible(p, p.steps[2]), false);
  p = changeStatus(p, p.steps[0].id, "completed");
  assert.equal(isEligible(p, p.steps[2]), true);
});
