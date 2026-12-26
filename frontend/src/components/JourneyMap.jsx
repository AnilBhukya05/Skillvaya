import {useMemo, useState, useEffect} from "react";
import {
  ArrowRight, BookOpen, CheckCircle2, Clock, Code2,
  Compass, Database, Flag, GitBranch, Layers3, Lock, Play, Pause, Rocket,
  ShieldCheck, Terminal, Network, Palette, ChartNoAxesCombined, Cpu,
  Workflow, Bug, Box, Puzzle, Server, Lightbulb, ChevronDown,
} from "lucide-react";
import { buildJourney } from "../data/journey.mjs";
import topics from "../data/journeyTopics.json";
import { Btn } from "./Shared";
import "./JourneyMap.css";
import RoadScene from "./RoadScene";

const statusLabels = {
  preview:"Learning milestone", ready:"Ready to start", "in-progress":"In progress",
  locked:"Locked", completed:"Completed", review:"Prior knowledge",
};
const statusIcons = {
  preview:BookOpen, ready:Play, "in-progress":Clock, locked:Lock,
  completed:CheckCircle2, review:CheckCircle2,
};
function stationIcon(node) {
  if (node.kind === "start") return Compass;
  if (node.kind === "finish") return Flag;
  const key = node.title.toLowerCase();
  const rules = [
    [/git|version control/, GitBranch],
    [/database|sql|mongo|persistence|storage|schema|indexing|data model/, Database],
    [/deploy|release|publish|capstone|export/, Rocket],
    [/security|auth|permission|risk|identity|backup/, ShieldCheck],
    [/testing|test design|quality|debug|defect|audit|troubleshoot/, Bug],
    [/api|http|server|express|integration|inference/, Server],
    [/network|routing|device communication|subnet|connectivity/, Network],
    [/html|css|wireframe|visual design|prototype|interface|design|ux|ui/, Palette],
    [/statistic|analysis|visualization|metric|report|spreadsheet|probability/, ChartNoAxesCombined],
    [/linux|terminal|shell|automation|docker|kubernetes|pipeline|orchestration/, Terminal],
    [/microcontroller|embedded|electronics|device|iot|edge/, Cpu],
    [/research|discovery|planning|strategy|requirements/, Lightbulb],
    [/react|javascript|python|java|c#|c\+\+|web|programming|langua|code|spring|framework/, Code2],
    [/workflow|process|transform|orchestration/, Workflow],
  ];
  return rules.find(([pattern]) => pattern.test(key))?.[1] || BookOpen;
}
function StatusPill({node}) {
  const Icon = statusIcons[node.status] || BookOpen;
  return <span className={"sv-journey-status sv-status-"+node.status}><Icon size={13} aria-hidden="true"/>{statusLabels[node.status] || node.status}</span>;
}
function LearningDetails({node,role,plan}) {
  const [expanded,setExpanded]=useState(false);
  if(!node) return null;
  if(node.kind==="start") return (
    <section className="sv-journey-details" aria-label="Start your learning path">
      <div className="sv-journey-detail-emblem"><Compass size={26}/></div>
      <h3>Start with the foundations</h3>
      <p>{node.objective} Select each milestone to preview its topics and practical learning goal.</p>
      <div className="sv-journey-detail-divider"/>
      <p className="sv-detail-label">Your destination</p><p>{role.name}</p>
      {!plan && <Btn to={"/onboarding?role="+role.id} className="w-full mt-4">Build my roadmap <ArrowRight size={16}/></Btn>}
    </section>
  );
  if(node.kind==="finish") return (
    <section className="sv-journey-details" aria-label="Learning destination">
      <div className="sv-journey-detail-emblem"><Flag size={26}/></div>
      <h3>{node.status==="completed"?"Learning path complete":"Your learning destination"}</h3>
      <p>{role.outcome}</p>
      <div className="sv-journey-detail-divider"/>
      <p className="sv-detail-label">Portfolio projects</p>
      <ul className="sv-detail-topics">{role.projects.map(p=><li key={p.id}><CheckCircle2 size={15}/><span>{p.name}</span></li>)}</ul>
      <p className="sv-small-note">Use the projects to apply what you have learned. Roadmap completion is not a professional certification.</p>
      <Btn to={plan?"/app/projects":"/onboarding?role="+role.id} className="w-full mt-4">{plan?"Explore projects":"Personalize my path"} <ArrowRight size={16}/></Btn>
    </section>
  );
  const Icon=stationIcon(node);
  const visibleTopics=expanded?node.topics:node.topics.slice(0,5);
  return (
    <section className="sv-journey-details" aria-label={"Details: "+node.title}>
      <div className="sv-journey-detail-emblem"><Icon size={25}/></div>
      <div className="sv-detail-heading"><p className="sv-detail-label">Step {String(node.number).padStart(2,"0")} · {node.hours}h{node.week>0?" · Week "+node.week:""}</p><StatusPill node={node}/></div>
      <h3>{node.title}</h3>
      <p>{node.objective}</p>
      <div className="sv-journey-detail-divider"/>
      <p className="sv-detail-label">What you'll learn{node.topics.length? " · "+node.topics.length+" topics":""}</p>
      {node.topics.length?<ul className="sv-detail-topics">{visibleTopics.map((topic,i)=><li key={i}><span className="sv-topic-number">{i+1}</span><span>{topic}</span></li>)}</ul>:<p>Explore the module to see its full lesson plan.</p>}
      {node.topics.length>5&&<button className="sv-detail-more" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?"Show fewer topics":"Show all "+node.topics.length+" topics"} <ChevronDown size={16} className={expanded?"rotate-180":""}/></button>}
      {node.exercise&&<div className="sv-detail-practice"><Puzzle size={17}/><div><p className="sv-detail-label">Put it into practice</p><p>{node.exercise}</p></div></div>}
      {node.prerequisites.length>0&&<div className="sv-prerequisite"><span className="sv-detail-label">{node.status==="locked"?"Complete first":"Comes after"}</span><p>{node.prerequisites.map(p=>p.name).join(", ")}</p></div>}
      {plan ? <Btn to={"/app/roadmap/module/"+node.id} className="w-full mt-4" variant={node.status==="locked"?"secondary":"primary"}>{node.status==="locked"?"View module requirements":node.status==="completed"||node.status==="review"?"Review module":"Open module"} <ArrowRight size={16}/></Btn>
        : <Btn to={"/onboarding?role="+role.id} className="w-full mt-4">Personalize this path <ArrowRight size={16}/></Btn>}
    </section>
  );
}
export default function JourneyMap({role,plan=null}) {
  const journey=useMemo(()=>buildJourney(role,plan,topics),[role,plan]);
  const [selectedId,setSelectedId]=useState(journey.currentId);
  const [depth,setDepth]=useState(true);
  const [expanded,setExpanded]=useState(false);
  const focusStation=(id,focus=false)=>{
    const el=document.getElementById("sv-journey-"+role.id+"-"+id);
    if(!el)return;
    const behavior=window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth";
    const viewport=el.closest("[data-road-viewport]");
    if(focus)el.focus({preventScroll:true});
    if(viewport && !viewport.classList.contains("sv-road-expanded")){
      const top=el.getBoundingClientRect().top-viewport.getBoundingClientRect().top+viewport.scrollTop;
      viewport.scrollTo({top: Math.max(0,top-viewport.clientHeight/2+el.offsetHeight/2),behavior});
    }else el.scrollIntoView({block:"center",behavior});
  };
  const [playing,setPlaying]=useState(false);
  const [tourIndex,setTourIndex]=useState(0);
  useEffect(()=>{
    if(!playing) return;
    const frame=journey.stations[tourIndex];
    if(!frame){setPlaying(false);return;}
    setSelectedId(frame.id);
    const animation=requestAnimationFrame(()=>{
      focusStation(frame.id);
    });
    const timer=setTimeout(()=>{
      if(tourIndex===journey.stations.length-1)setPlaying(false);
      else setTourIndex(i=>i+1);
    },2400);
    return()=>{cancelAnimationFrame(animation);clearTimeout(timer);};
  },[playing,tourIndex,journey,role.id]);
  useEffect(()=>{
    if(!playing)return;
    const stopOnEscape=event=>{if(event.key==="Escape")setPlaying(false);};
    document.addEventListener("keydown",stopOnEscape);
    return()=>document.removeEventListener("keydown",stopOnEscape);
  },[playing]);
  const playTour=()=>{setTourIndex(0);setPlaying(true);};
  useEffect(()=>{
    if(!journey.stations.some(node=>node.id===selectedId)) setSelectedId(journey.currentId);
  },[journey,selectedId]);
  const selected=journey.stations.find(node=>node.id===selectedId)||journey.stations[0];
  const jumpToCurrent=()=>{
    setPlaying(false);
    setSelectedId(journey.currentId);
    requestAnimationFrame(()=>{
      focusStation(journey.currentId,true);
    });
  };
  return (
    <section className="sv-journey-shell" aria-label={role.name+" learning journey"}>
      <div className="sv-journey-toolbar">
        <div><h2 className="sv-journey-heading">Your learning journey</h2><p className="sv-journey-caption">Follow the winding road from start to destination. Select a signpost to explore its lessons.</p></div>
        <div className="sv-journey-actions">
          <div className="sv-journey-switch" role="group" aria-label="Map appearance">
            <button aria-pressed={depth} onClick={()=>setDepth(true)}><Layers3 size={15}/> 3D road</button>
            <button aria-pressed={!depth} onClick={()=>setDepth(false)}><Box size={15}/> List map</button>
          </div>
          {depth&&<button type="button" className="sv-journey-current" aria-pressed={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?"Compact view":"Full route"}</button>}
          <button type="button" className="sv-journey-current" onClick={playing?()=>setPlaying(false):playTour}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?"Pause tour":"Play journey"}</button>
          {plan&&<button className="sv-journey-current" onClick={jumpToCurrent}><Compass size={16}/>{journey.done?"Finish":"My next step"}</button>}
        </div>
      </div>
      {plan&&<div className="sv-journey-legend" aria-label="Roadmap status">
        {["ready","in-progress","completed","review","locked"].map(status=><StatusPill key={status} node={{status}}/>)}
      </div>}
      <div className={"sv-journey-layout"+(depth?" sv-road-layout":"")}>
        {depth ? <div className="sv-road-main">
          <RoadScene stations={journey.stations} selectedId={selected.id} roleId={role.id} stationIcon={stationIcon} plan={plan} onSelect={id=>{setPlaying(false);setSelectedId(id);}} expanded={expanded}/>
          <div className="sv-road-navigator" aria-label="Road milestone navigation">
            <button type="button" disabled={journey.stations[0].id===selected.id} onClick={()=>{setPlaying(false);const previous=journey.stations[journey.stations.findIndex(n=>n.id===selected.id)-1];if(previous){setSelectedId(previous.id);focusStation(previous.id);}}}><ArrowRight className="rotate-180" size={16}/> Previous</button>
            <span aria-live="polite">{journey.stations.findIndex(n=>n.id===selected.id)+1} / {journey.stations.length} · {selected.title}</span>
            <button type="button" disabled={journey.stations.at(-1).id===selected.id} onClick={()=>{setPlaying(false);const next=journey.stations[journey.stations.findIndex(n=>n.id===selected.id)+1];if(next){setSelectedId(next.id);focusStation(next.id);}}}>Next <ArrowRight size={16}/></button>
          </div>
          <div className="sv-road-mobile-details"><LearningDetails key={selected.id} node={selected} role={role} plan={plan}/></div>
        </div> : <div className="sv-journey-board sv-journey-flat" aria-label="Start to finish learning map">
          <ol className="sv-journey-track">
            {journey.stations.map((node,i)=>{
              const Icon=stationIcon(node),chosen=selected?.id===node.id;
              return (
                <li key={node.id} className={"sv-journey-station sv-journey-"+node.kind+(chosen?" sv-chosen":"")} data-direction={node.direction||""} style={{"--journey-row":node.row,"--journey-column":node.column,"--journey-delay":Math.min(i*45,280)+"ms"}}>
                  <button id={"sv-journey-"+role.id+"-"+node.id} type="button" aria-pressed={chosen} aria-label={(node.kind==="module"?"Step "+node.number+": ":"")+node.title+(node.kind==="module"&&plan?", "+statusLabels[node.status]:"")} onClick={()=>{setPlaying(false);setSelectedId(node.id);}} className={"sv-journey-node sv-node-"+node.status+(node.current?" sv-node-current":"")}>
                    <div className="sv-journey-node-top">
                      <div className="sv-journey-node-icon"><Icon size={24} strokeWidth={1.9} aria-hidden="true"/></div>
                      <span className="sv-journey-node-step">{node.kind==="module"?String(node.number).padStart(2,"0"):node.kind==="start"?"START":"FINISH"}</span>
                    </div>
                    <div className="sv-journey-node-text">
                      <span className="sv-journey-node-title">{node.title}</span>
                      {node.kind==="module" ? <span className="sv-journey-node-meta"><Clock size={12}/>{node.hours}h <span>·</span> {node.topics.length} topics</span>:<span className="sv-journey-node-meta">{node.kind==="start"?"Begin with the first milestone":role.name}</span>}
                    </div>
                    <div className="sv-journey-node-footer">
                      {node.kind==="module"&&plan?<StatusPill node={node}/>:<span className="sv-journey-node-caption">{node.kind==="module"?"Preview module":node.kind==="start"?"Learning begins":"Learning goal"}</span>}
                      <ArrowRight size={17} className="sv-journey-node-arrow"/>
                    </div>
                    {node.current&&<span className="sv-journey-you-are-here">{journey.done?"Reached":"You are here"}</span>}
                  </button>
                  {chosen&&!playing&&<div className="sv-journey-inline-detail"><LearningDetails key={node.id} node={node} role={role} plan={plan}/></div>}
                  {node.direction&&<div aria-hidden="true" className={"sv-journey-connector"+(node.nextActive||(playing&&chosen)?" sv-journey-connector-active":"")}><span className="sv-journey-line"/><ArrowRight className="sv-direction-arrow" size={23} strokeWidth={2.6}/></div>}
                </li>
              );
            })}
          </ol>
        </div>}
        <aside className="sv-journey-side-detail"><LearningDetails key={selected.id} node={selected} role={role} plan={plan}/></aside>
      </div>
      {playing&&<div className="sv-journey-tour-control" role="status"><span>Guided tour · {tourIndex+1}/{journey.stations.length}</span><button onClick={()=>setPlaying(false)}><Pause size={16}/> Pause</button></div>}
    </section>
  );
}
