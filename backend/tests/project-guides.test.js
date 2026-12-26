import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { projectRecord, projectUpdate } from "../src/project-progress.js";
const read = (file) => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), "utf8"));
const roles = read("../data/catalog.json");
const guides = read("../data/projectGuides.json");
const project = guides.frontend[0];
test("all 29 careers have five projects covering every difficulty, preserving original IDs", () => {
  assert.equal(Object.keys(guides).length, 29);
  assert.equal(Object.values(guides).flat().length, 145);
  for (const role of roles) {
    const projects = guides[role.id];
    assert.equal(projects.length, 5);
    assert.equal(new Set(projects.map(p => p.id)).size, 5);
    assert.deepEqual(new Set(projects.map(p=>p.difficulty)), new Set(["Beginner","Intermediate","Advanced"]));
    for (const old of role.projects) {
      const p = projects.find(p=>p.id===old.id);
      assert.equal(p.name, old.name);
      assert.deepEqual(p.criteria, old.criteria);
    }
    for (const p of projects) {
      assert.ok(p.stack.length >= 2 && p.steps.length >= 6);
      assert.equal(new Set(p.steps.map(s=>s.id)).size, p.steps.length);
      assert.ok(p.deployment.platform && p.deployment.instructions.length >= 3);
      if (p.deployment.url) assert.equal(new URL(p.deployment.url).protocol,"https:");
    }
  }
  assert.deepEqual(read("../../frontend/src/data/projectGuides.json"),guides);
});
test("old project records retain status and links", () => {
  assert.deepEqual(projectRecord({status:"completed",url:"https://github.com/user/project"}), {
    status:"completed",url:"https://github.com/user/project",repoUrl:"https://github.com/user/project",liveUrl:"",completedSteps:[]
  });
  assert.equal(projectRecord({url:"https://example.org"}).liveUrl,"https://example.org");
  assert.deepEqual(projectUpdate({status:"completed",url:"https://example.org"},project),{ status:"completed",url:"https://example.org" });
});
test("new links and checklist are validated and remain independently persisted", () => {
  const record=projectUpdate({status:"in-progress",repoUrl:"https://github.com/user/project",liveUrl:"https://example.org",completedSteps:["plan","build-1"]},project);
  assert.equal(record.repoUrl,"https://github.com/user/project");
  assert.equal(record.liveUrl,"https://example.org");
  assert.deepEqual(record.completedSteps,["plan","build-1"]);
  for (const body of [{status:"in-progress",completedSteps:["unknown"]},{status:"completed",completedSteps:["plan","plan"]},{status:"completed",repoUrl:"javascript:alert(1)"},{status:"completed",liveUrl:"https://user:password@example.org"},{status:"made-up"}]) {
    assert.throws(()=>projectUpdate(body,project));
  }
  assert.throws(()=>projectUpdate({status:"completed"},undefined));
  assert.equal(projectUpdate({status:"not-started",repoUrl:"",liveUrl:""},project).url,"");
});
