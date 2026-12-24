import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import express from "express";
import { getLesson, gradeTopicQuiz, learningRouter } from "../src/learning.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/catalog.json", import.meta.url)));
const curricula = JSON.parse(fs.readFileSync(new URL("../data/completeLessons.json", import.meta.url)));

test("all 29 career paths expose a definition, 3 reading paragraphs, 5 MCQs, and references without private answer keys", () => {
  let modules=0, topics=0, questions=0, videos=0;
  for (const role of catalog) for (const mod of role.modules) {
    const lesson=getLesson(role.id,mod.id);
    modules++;
    for (const topic of lesson.topics) {
      topics++;
      assert.ok(topic.reading.definition.trim().length>12);
      assert.ok(topic.reading.paragraphs.length>=2 && topic.reading.paragraphs.length<=3);
      assert.ok(topic.reading.paragraphs.every(p => p.trim().length>10));
      assert.match(topic.reading.reference.url,/^https:\/\//);
      if (topic.reading.video) {
        assert.match(topic.reading.video.url,/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/);
        videos++;
      }
      assert.equal(topic.questions.length,5);
      assert.equal(new Set(topic.questions.map(q=>q.prompt)).size,5);
      for (const q of topic.questions) {
        questions++;
        assert.equal(q.answer, undefined);
        assert.equal(q.explanation, undefined);
        assert.equal(new Set(q.options).size, q.options.length);
        assert.ok(q.options.length>=3);
      }
      const privateQs=curricula[role.id+":"+mod.id].topics.find(t=>t.id===topic.id).questions;
      const correct=Object.fromEntries(privateQs.map(q=>[q.id,q.answer]));
      const wrong=Object.fromEntries(privateQs.map(q=>[q.id,(q.answer+1)%q.options.length]));
      assert.equal(gradeTopicQuiz(role.id,mod.id,topic.id,correct).score,5);
      assert.equal(gradeTopicQuiz(role.id,mod.id,topic.id,wrong).score,0);
      assert.equal(gradeTopicQuiz(role.id,mod.id,topic.id,{}).status,400);
      assert.equal(gradeTopicQuiz(role.id,mod.id,topic.id,{...correct,extra:0}).status,400);
      assert.equal(gradeTopicQuiz(role.id,mod.id,topic.id,{...correct,q1:99}).status,400);
    }
  }
  assert.equal(modules,152);
  assert.equal(topics,666);
  assert.equal(questions,3330);
  assert.ok(videos>0);
  assert.equal(gradeTopicQuiz("unknown","x","y",{}).status,404);
});

test("HTTP reading quiz endpoint returns score and feedback after complete submission", async()=>{
  const app=express(); app.use(express.json()); app.use("/api",learningRouter());
  const server=app.listen(0,"127.0.0.1");
  try {
    await new Promise(resolve=>server.once("listening",resolve));
    const url="http://127.0.0.1:"+server.address().port+"/api/lessons/frontend/web";
    const lesson=await (await fetch(url)).json();
    const topic=lesson.topics.find(t=>t.title==="WCAG principles");
    assert.equal(topic.questions.length,5);
    const source=curricula["frontend:web"].topics.find(t=>t.id===topic.id);
    const answers=Object.fromEntries(source.questions.map(q=>[q.id,q.answer]));
    const endpoint=url+"/topics/"+topic.id+"/quiz";
    const request=async answers=>fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({answers})});
    assert.equal((await request({})).status,400);
    const res=await request(answers);
    assert.equal(res.status,200);
    const grade=await res.json();
    assert.equal(grade.score,5);
    assert.ok(grade.results.every(r=>r.correct&&r.explanation));
  } finally { await new Promise(resolve=>server.close(resolve)); }
});
