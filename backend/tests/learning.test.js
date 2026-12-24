import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import fs from "node:fs";
import { learningRouter, getLesson, getExam, gradeExam } from "../src/learning.js";

const catalog = JSON.parse(
  fs.readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"),
);
const detailed = JSON.parse(
  fs.readFileSync(new URL("../data/completeLessons.json", import.meta.url), "utf8"),
);

test("all 29 careers and 152 modules have detailed topics, exercises and private answer keys", () => {
  let total = 0, topics = 0, problems = 0;
  assert.equal(catalog.length, 29);
  for (const role of catalog) {
    for (const module of role.modules) {
      const result = getLesson(role.id, module.id);
      assert.equal(result.moduleId, module.id);
      assert.equal(result.roleId, role.id);
      assert.equal(result.mode, "course");
      assert.ok(result.topics.length >= 4);
      assert.equal(new Set(result.topics.map(t => t.id)).size, result.topics.length);
      total++;
      topics += result.topics.length;
      for (const t of result.topics) {
        assert.ok((t.code || t.example) && t.task && t.check && t.explanation);
        assert.ok(t.quiz.prompt && t.quiz.options.length === 3);
        assert.equal(t.quiz.answer, undefined);
        assert.equal(t.quiz.explanation, undefined);
        assert.ok(t.source.startsWith("https://"));
        assert.equal(t.problems.length, 2);
        for (const p of t.problems) {
          assert.ok(p.description && p.hint && p.expected);
          problems++;
        }
      }
    }
  }
  assert.equal(total, 152);
  assert.equal(topics, 666);
  assert.equal(problems, 1332);
  assert.equal(getLesson("frontend", "unknown"), null);
});

test("all module and career exams have valid unique question IDs, server-only answers and correct grading", () => {
  let exams = 0;
  for (const role of catalog) {
    for (const moduleId of [...role.modules.map(m=>m.id), "final"]) {
      const exam = getExam(role.id, moduleId);
      assert.ok(exam.questions.length >= 4);
      if (moduleId === "final") assert.equal(exam.questions.length, role.modules.length * 3);
      else assert.equal(exam.questions.length, detailed[role.id + ":" + moduleId].topics.length);
      assert.equal(new Set(exam.questions.map(q=>q.id)).size, exam.questions.length);
      const correct = {}, wrong = {};
      for (const question of exam.questions) {
        assert.equal(question.answer, undefined);
        assert.equal(question.explanation, undefined);
        const [m,t] = question.id.split(":");
        const q = detailed[role.id+":"+m].topics.find(topic=>topic.id===t).quiz;
        assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length);
        assert.equal(new Set(q.options).size, q.options.length);
        correct[question.id] = q.answer;
        wrong[question.id] = (q.answer+1)%q.options.length;
      }
      const scored = gradeExam(role.id,moduleId,correct);
      assert.equal(scored.status,200);
      assert.equal(scored.percent,100);
      assert.equal(scored.passed,true);
      assert.equal(scored.results.length,exam.questions.length);
      const failed = gradeExam(role.id,moduleId,wrong);
      assert.equal(failed.percent,0);
      assert.equal(failed.passed,false);
      assert.equal(gradeExam(role.id,moduleId,{}).status,400);
      assert.equal(gradeExam(role.id,moduleId,{...correct,unknown:0}).status,400);
      const first = exam.questions[0].id;
      assert.equal(gradeExam(role.id,moduleId,{...correct,[first]:99}).status,400);
      exams++;
    }
  }
  assert.equal(exams,181);
  assert.equal(getExam("unknown","final"),null);
  assert.equal(gradeExam("frontend","unknown",{}).status,404);
});

test("HTTP lesson endpoint, server grading, live lab shape, caching and failure handling", async () => {
  let calls = 0;
  const fetchImpl = async (url) => {
    calls++;
    const u = new URL(url);
    assert.equal(u.origin, "https://openlibrary.org");
    assert.equal(u.pathname, "/search.json");
    assert.equal(u.searchParams.get("limit"), "5");
    if (u.searchParams.get("q") === "HTML CSS")
      return { ok: false, status: 503 };
    return {
      ok: true,
      json: async () => ({
        docs: [
          {
            key: "/works/OL123W",
            title: "Example mocked title",
            author_name: ["Test author"],
            first_publish_year: 2020,
          },
        ],
      }),
    };
  };
  const app = express();
  app.use(express.json());
  app.use("/api", learningRouter({ fetchImpl }));
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const base = "http://127.0.0.1:" + server.address().port + "/api";
  const req = async (path, options) => fetch(base + path, options);
  const grade = (answer) =>
    req("/lessons/frontend/web/topics/topic-1/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer }),
    });
  try {
    const r = await req("/lessons/frontend/web");
    assert.equal(r.status, 200);
    const data = await r.json();
    assert.equal(data.topics.length, detailed["frontend:web"].topics.length);
    assert.equal(data.topics[0].quiz.answer, undefined);
    const correct = detailed["frontend:web"].topics[0].quiz.answer;
    assert.equal((await (await grade(correct)).json()).correct, true);
    assert.equal(
      (await (await grade((correct + 1) % 3)).json()).correct,
      false,
    );
    assert.equal((await grade(99)).status, 400);
    assert.equal((await req("/lessons/frontend/not-real")).status, 404);
    const exam = await (await req("/learning-assessment/frontend/web")).json();
    assert.equal(exam.questions[0].answer,undefined);
    const answers = Object.fromEntries(exam.questions.map(q=>[
      q.id, detailed["frontend:web"].topics.find(t=>t.id===q.id.split(":")[1]).quiz.answer
    ]));
    const submit = a => req("/learning-assessment/frontend/web/grade",{
      method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({answers:a})
    });
    const result = await (await submit(answers)).json();
    assert.equal(result.percent,100);
    assert.equal((await submit({})).status,400);
    assert.equal((await req("/learning-assessment/unknown/final")).status,404);
    assert.equal(
      (await req("/learning-lab/books?subject=unknown")).status,
      400,
    );
    const books = await (
      await req("/learning-lab/books?subject=javascript")
    ).json();
    assert.equal(books.source, "Open Library");
    assert.equal(books.results[0].title, "Example mocked title");
    await req("/learning-lab/books?subject=javascript");
    assert.equal(calls, 1);
    assert.equal((await req("/learning-lab/books?subject=html")).status, 502);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  }
});
