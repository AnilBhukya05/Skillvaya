import express from "express";
import fs from "node:fs";

// Learning content is versioned with the backend. It is not scraped from third-party pages.
const catalog = JSON.parse(
  fs.readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"),
);
const lessons = JSON.parse(
  fs.readFileSync(new URL("../data/completeLessons.json", import.meta.url), "utf8"),
);

export function getLesson(roleId, moduleId) {
  const role = catalog.find((r) => r.id === roleId);
  const module = role?.modules.find((m) => m.id === moduleId);
  if (!module) return null;
  const detailed = lessons[role.id + ":" + module.id];
  if (!detailed) return null;
  return {
    roleId: role.id,
    roleName: role.name,
    moduleId: module.id,
    title: module.name,
    objective: module.objective,
    hours: module.hours,
    exercise: module.exercise,
    source: { title: module.resource, url: module.url },
    mode: "course",
    level: detailed.level,
    topics: detailed.topics.map(({ quiz, questions, ...topic }) => ({
      ...topic,
      quiz: { prompt: quiz.prompt, options: quiz.options },
      questions: (questions || []).map(({ id, prompt, options }) => ({ id, prompt, options })),
    })),
  };
}

// Reading checks are independent of the existing module/final exams.
export function gradeTopicQuiz(roleId, moduleId, topicId, answers) {
  const topic = lessons[roleId + ":" + moduleId]?.topics.find(t => t.id === topicId);
  const questions = topic?.questions;
  if (!questions?.length) return { status: 404, error: "Topic quiz not found." };
  if (!answers || typeof answers !== "object" || Array.isArray(answers) ||
      Object.keys(answers).length !== questions.length ||
      questions.some(q => !Object.hasOwn(answers, q.id) ||
        !Number.isInteger(answers[q.id]) ||
        answers[q.id] < 0 || answers[q.id] >= q.options.length)) {
    return { status: 400, error: "Choose one valid answer for every question." };
  }
  const results = questions.map(q => ({
    id: q.id,
    correct: answers[q.id] === q.answer,
    selected: answers[q.id],
    expected: q.answer,
    explanation: q.explanation,
  }));
  return {
    status: 200,
    total: results.length,
    score: results.filter(r => r.correct).length,
    results,
  };
}

const PASS_PERCENT = 75;

function examQuestions(roleId, moduleId) {
  const role = catalog.find((r) => r.id === roleId);
  if (!role) return null;
  const final = moduleId === "final";
  const modules = final ? role.modules : role.modules.filter((m) => m.id === moduleId);
  if (!modules.length) return null;
  const questions = [];
  for (const m of modules) {
    const topics = lessons[roleId + ":" + m.id].topics;
    // Career finals cover every module: one early concept, one later concept,
    // and the applied lab. Module exams cover every topic.
    const chosen = final ? [topics[0], topics[Math.floor(topics.length / 2)], topics.at(-1)] : topics;
    for (const topic of chosen) {
      questions.push({
        id: m.id + ":" + topic.id,
        moduleTitle: m.name,
        topicTitle: topic.title,
        ...topic.quiz,
      });
    }
  }
  return {
    title: final ? role.name + " — career final test" : modules[0].name + " — module test",
    roleId,
    moduleId,
    passPercent: PASS_PERCENT,
    questions,
  };
}

export function getExam(roleId, moduleId) {
  const exam = examQuestions(roleId, moduleId);
  if (!exam) return null;
  return {
    ...exam,
    questions: exam.questions.map(({ id, moduleTitle, topicTitle, prompt, options }) => ({
      id, moduleTitle, topicTitle, prompt, options,
    })),
  };
}

export function gradeExam(roleId, moduleId, answers) {
  const exam = examQuestions(roleId, moduleId);
  if (!exam) return { status: 404, error: "Assessment not found." };
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    return { status: 400, error: "Provide one answer for every question." };
  }
  const allowed = new Set(exam.questions.map((q) => q.id));
  if (Object.keys(answers).length !== allowed.size ||
      Object.keys(answers).some((id) => !allowed.has(id)) ||
      exam.questions.some((q) => !Object.hasOwn(answers, q.id) ||
        !Number.isInteger(answers[q.id]) || answers[q.id] < 0 ||
        answers[q.id] >= q.options.length)) {
    return { status: 400, error: "Answer every question with a valid option." };
  }
  const results = exam.questions.map((q) => ({
    id: q.id,
    moduleTitle: q.moduleTitle,
    topicTitle: q.topicTitle,
    prompt: q.prompt,
    selected: q.options[answers[q.id]],
    expected: q.options[q.answer],
    correct: answers[q.id] === q.answer,
    explanation: q.explanation,
  }));
  const score = results.filter((r) => r.correct).length;
  const total = results.length;
  return { status: 200, score, total, percent: Math.round(score * 100 / total),
    passed: score * 100 >= total * PASS_PERCENT, passPercent: PASS_PERCENT, results };
}

// A bounded, read-only public data lab. Only fixed search terms and an official
// upstream host are permitted; no arbitrary URLs or user credentials are forwarded.
const queries = {
  javascript: "JavaScript",
  react: "React JavaScript",
  html: "HTML CSS",
  databases: "MongoDB",
};
export function learningRouter({ fetchImpl = globalThis.fetch } = {}) {
  const router = express.Router();
  const cache = new Map();
  const inFlight = new Map();
  router.get("/lessons/:roleId/:moduleId", (req, res) => {
    const lesson = getLesson(req.params.roleId, req.params.moduleId);
    if (!lesson)
      return res
        .status(404)
        .json({ error: "Lesson not found. Return to your roadmap." });
    res.json(lesson);
  });
  router.post(
    "/lessons/:roleId/:moduleId/topics/:topicId/check",
    (req, res) => {
      const { roleId, moduleId, topicId } = req.params;
      const topic = lessons[roleId + ":" + moduleId]?.topics.find(
        (t) => t.id === topicId,
      );
      const q = topic?.quiz;
      if (!q)
        return res.status(404).json({ error: "Topic question not found." });
      const answer = req.body?.answer;
      if (
        !Number.isInteger(answer) ||
        answer < 0 ||
        answer >= q.options.length
      ) {
        return res.status(400).json({ error: "Select a valid option." });
      }
      res.json({ correct: answer === q.answer, explanation: q.explanation });
    },
  );
  router.post("/lessons/:roleId/:moduleId/topics/:topicId/quiz", (req, res) => {
    const { roleId, moduleId, topicId } = req.params;
    const { status, ...result } = gradeTopicQuiz(roleId, moduleId, topicId, req.body?.answers);
    res.status(status).json(result);
  });
  router.get("/learning-assessment/:roleId/:moduleId", (req, res) => {
    const exam = getExam(req.params.roleId, req.params.moduleId);
    if (!exam) return res.status(404).json({ error: "Assessment not found." });
    return res.json(exam);
  });
  router.post("/learning-assessment/:roleId/:moduleId/grade", (req, res) => {
    const { status, ...grade } = gradeExam(req.params.roleId, req.params.moduleId, req.body?.answers);
    return res.status(status).json(grade);
  });
  router.get("/learning-lab/books", async (req, res) => {
    const subject = req.query.subject;
    if (typeof subject !== "string" || !Object.hasOwn(queries, subject)) {
      return res.status(400).json({ error: "Choose a supported book topic." });
    }
    const cached = cache.get(subject);
    if (cached && Date.now() - cached.time < 5 * 60 * 1000)
      return res.json(cached.data);
    try {
      if (!inFlight.has(subject)) {
        const task = (async () => {
          const params = new URLSearchParams({
            q: queries[subject],
            fields: "key,title,author_name,first_publish_year",
            limit: "5",
          });
          const upstream = await fetchImpl(
            "https://openlibrary.org/search.json?" + params,
            {
              headers: {
                Accept: "application/json",
                "User-Agent":
                  "SkillvayaLearningLab/1.0 (educational browser lab)",
              },
              signal: AbortSignal.timeout(8000),
              redirect: "error",
            },
          );
          if (!upstream.ok) throw Error("Upstream returned " + upstream.status);
          const raw = await upstream.json();
          if (!Array.isArray(raw.docs)) throw Error("Invalid upstream format");
          const results = raw.docs
            .slice(0, 5)
            .filter((b) => typeof b.title === "string")
            .map((b, index) => ({
              key:
                typeof b.key === "string" && /^\/works\/OL\d+W$/.test(b.key)
                  ? b.key
                  : "result-" + index,
              title: b.title.slice(0, 300),
              authors: Array.isArray(b.author_name)
                ? b.author_name.filter((a) => typeof a === "string").slice(0, 3)
                : [],
              year: Number.isInteger(b.first_publish_year)
                ? b.first_publish_year
                : null,
            }));
          const data = {
            source: "Open Library",
            query: queries[subject],
            retrievedAt: new Date().toISOString(),
            results,
          };
          cache.set(subject, { time: Date.now(), data });
          return data;
        })();
        inFlight.set(subject, task);
        task.finally(() => inFlight.delete(subject)).catch(() => {});
      }
      res.json(await inFlight.get(subject));
    } catch {
      res
        .status(502)
        .json({
          error:
            "Open Library is temporarily unavailable. Try again or open the source directly.",
        });
    }
  });
  return router;
}
