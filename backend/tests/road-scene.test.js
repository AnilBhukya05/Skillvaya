import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {roadGeometry,roadProgress} from "../../frontend/src/data/road-scene.mjs";
import {buildJourney} from "../../frontend/src/data/journey.mjs";
import {createPlan,changeStatus} from "../data/planner.mjs";
const roles=JSON.parse(fs.readFileSync(new URL("../data/catalog.json",import.meta.url)));
const topics=JSON.parse(fs.readFileSync(new URL("../../frontend/src/data/journeyTopics.json",import.meta.url)));
test("every career has a continuous elevated road at mobile and desktop widths",()=>{
  for(const role of roles)for(const width of [280,320,390,560,760,1080,1440]){
    const stations=buildJourney(role,null,topics).stations;
    const g=roadGeometry(width,stations.length);
    for(let i=0;i<stations.length;i++){
      const p=g.point(i),side=g.compact?"right":i%2===0?"left":"right";
      const w=g.compact?Math.max(125,width*.59):Math.min(250,width*.40);
      const x=side==="left"?Math.max(12,p.x-g.half-w-22):Math.min(width-w-12,p.x+g.half+22);
      assert.ok(x>=0&&x+w<=width);
      assert.ok(p.y>=0&&p.y<g.height);
      if(i)assert.ok(p.y-g.point(i-1).y>125,"signposts have enough vertical spacing");
      assert.ok(g.world(i).y>0,"road is lifted above ground");
    }
    for(let t=-.29;t<=g.total+.29;t+=.013){
      const left=g.edge(t,-1),right=g.edge(t,1);
      assert.ok(Number.isFinite(left.x)&&Number.isFinite(right.y));
      assert.ok(left.x<right.x,"road edges do not reverse");
      assert.ok(left.x>=0&&right.x<=width);
    }
  }
});
test("only a contiguous prefix counts as travelled road, including prior knowledge",()=>{
  assert.equal(roadProgress([{status:"completed"},{status:"completed"},{status:"locked"},{status:"completed"}]),1);
  const role=roles[0],plan=createPlan(role,8,[]);
  assert.equal(roadProgress(buildJourney(role,plan,topics).stations),0);
  const completed=changeStatus(plan,role.modules[0].id,"completed");
  assert.equal(roadProgress(buildJourney(role,completed,topics).stations),1);
  assert.equal(roadProgress(buildJourney(role,null,topics).stations),0);
});
