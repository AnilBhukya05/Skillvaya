import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {buildJourney} from "../../frontend/src/data/journey.mjs";
import {createPlan,changeStatus} from "../data/planner.mjs";
const catalog=JSON.parse(fs.readFileSync(new URL("../data/catalog.json",import.meta.url)));
const lessons=JSON.parse(fs.readFileSync(new URL("../data/completeLessons.json",import.meta.url)));
const topics=JSON.parse(fs.readFileSync(new URL("../../frontend/src/data/journeyTopics.json",import.meta.url)));

test("all 29 journeys show every module and its actual topic titles in order with correct START / FINISH",()=>{
  let count=0;
  for(const role of catalog){
    const journey=buildJourney(role,null,topics);
    assert.equal(journey.stations[0].kind,"start");
    assert.equal(journey.stations.at(-1).kind,"finish");
    assert.deepEqual(journey.modules.map(m=>m.id),role.modules.map(m=>m.id));
    assert.ok(journey.modules.every(m=>m.status==="preview"));
    for (const m of journey.modules){
      const lesson=lessons[role.id+":"+m.id];
      assert.deepEqual(m.topics,lesson.topics.map(t=>t.title.replace(/^Applied lab:/,"Worked application:")));
      count+=m.topics.length;
    }
    for (let i=0;i<journey.stations.length-1;i++){
      const a=journey.stations[i], b=journey.stations[i+1];
      if(a.row===b.row) assert.equal(a.direction,b.column>a.column?"right":"left");
      else {assert.equal(a.direction,"down");assert.equal(a.column,b.column);assert.equal(b.row,a.row+1);}
    }
    assert.equal(journey.stations.at(-1).direction,null);
  }
  assert.equal(count,666);
});
test("journey reflects real prerequisite status and does not mutate user learning progress",()=>{
  const role=catalog[0];const plan=createPlan(role,8,[]);
  const initial=JSON.stringify(plan);
  const j=buildJourney(role,plan,topics);
  assert.equal(j.currentId,role.modules[0].id);assert.equal(j.modules[0].status,"ready");
  assert.ok(j.modules.slice(1).every(m=>m.status==="locked"));
  assert.equal(JSON.stringify(plan),initial);
  let next=changeStatus(plan,role.modules[0].id,"in-progress");
  assert.equal(buildJourney(role,next,topics).modules[0].status,"in-progress");
  next=changeStatus(next,role.modules[0].id,"completed");
  assert.equal(buildJourney(role,next,topics).currentId,role.modules[1].id);
  next=changeStatus(next,role.modules[1].id,"review");
  assert.equal(buildJourney(role,next,topics).currentId,role.modules[2].id);
  for (const m of role.modules.slice(2)) next=changeStatus(next,m.id,"completed");
  const done=buildJourney(role,next,topics);
  assert.equal(done.done,true);
  assert.equal(done.currentId,"__finish");
});
