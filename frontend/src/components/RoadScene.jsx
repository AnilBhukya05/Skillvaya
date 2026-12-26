import { useLayoutEffect, useEffect, useRef, useState, useMemo } from "react";
import { ArrowRight, Check, Lock, Clock, Play } from "lucide-react";
import { roadGeometry, roadProgress } from "../data/road-scene.mjs";
import "./RoadScene.css";

const states = {
  ready:{text:"Ready to start",color:"#167d64",icon:Play},
  "in-progress":{text:"In progress",color:"#ad721a",icon:Clock},
  completed:{text:"Completed",color:"#167d64",icon:Check},
  review:{text:"Prior knowledge",color:"#6664a4",icon:Check},
  locked:{text:"Locked",color:"#697e78",icon:Lock},
  preview:{text:"Explore milestone",color:"#1d6764",icon:ArrowRight},
};

export function drawScene(canvas, g, stations, pixelRatio = 1) {
  const {width:w,height:h,total,project,world,edge,point}=g;
  const dpr=Math.min(pixelRatio,2,Math.sqrt(10000000/(w*h)));
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  const ctx=canvas.getContext("2d");
  if(!ctx)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const samples=Array.from({length:Math.ceil((total+.58)*45)+1},(_,i)=>-.29+i/Math.ceil((total+.58)*45)*(total+.58));
  const path=(points,fill)=>{ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();};
  const line=(points,color,width,dash=[])=>{ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin="round";ctx.lineCap="round";ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);};
  // A cast shadow follows the same path on the ground, not the lifted ribbon.
  ctx.save();ctx.shadowColor="#294b3a25";ctx.shadowBlur=18;ctx.shadowOffsetY=5;
  line(samples.map(t=>project({...world(t),y:0})),"#4d75613a",g.half*1.65);ctx.restore();
  // Depth-sorted extruded road side faces, then the continuous top surface.
  const topL=samples.map(t=>edge(t,-1)),topR=samples.map(t=>edge(t,1));
  const baseL=samples.map(t=>edge(t,-1,-19)),baseR=samples.map(t=>edge(t,1,-19));
  path([...baseL,...baseR.slice().reverse()], "#23383a");
  path([...topL,...baseL.slice().reverse()], "#304345");
  path([...topR,...baseR.slice().reverse()], "#18292d");
  path([topL.at(-1),topR.at(-1),baseR.at(-1),baseL.at(-1)],"#253639");
  const asphalt=ctx.createLinearGradient(0,0,w,h*.28);
  asphalt.addColorStop(0,"#35494b");asphalt.addColorStop(.48,"#26383c");asphalt.addColorStop(1,"#3e5051");
  path([...topL,...topR.slice().reverse()],asphalt);
  line(topL,"#d5e9d6",2.2);line(topR,"#d5e9d6",2.2);
  line(samples.map(t=>edge(t,-1,0,5)),"#abc4ad",1.25);
  line(samples.map(t=>edge(t,1,0,5)),"#abc4ad",1.25);
  const reached=roadProgress(stations);
  if(reached>0){
    // Travelled surface is visibly different yet leaves directional markings readable.
    const travelled=samples.filter(t=>t<=reached);
    path([...travelled.map(t=>edge(t,-1,0,7)),...travelled.slice().reverse().map(t=>edge(t,1,0,7))],"#397666");
    line(travelled.map(t=>edge(t,1,0,5)),"#a8e6bb",2.5);
  }
  line(samples.map(point),"#f3f5edc9",g.compact?2.4:3.4,[10,12]);
  // Forward-facing road chevrons at every connection.
  for(let i=0;i<total;i++){
    const t=i+.5,p=point(t),a=point(t-.02),b=point(t+.02);
    const angle=Math.atan2(b.y-a.y,b.x-a.x);
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);
    ctx.beginPath();ctx.moveTo(-9,-8);ctx.lineTo(0,0);ctx.lineTo(-9,8);ctx.strokeStyle=i<reached?"#cbf4ca":"#f7d68e";ctx.lineWidth=3;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();ctx.restore();
  }
  // Start and finish road markings.
  for(const t of [0,total]){
    const l=edge(t,-1,0,4),r=edge(t,1,0,4);
    line([l,r],"#f5f7e6",3,[5,4]);
  }
}

export default function RoadScene({stations,selectedId,roleId,plan,stationIcon,onSelect,expanded}) {
  const wrapper=useRef(null),canvas=useRef(null),traveler=useRef(null),position=useRef(null);
  const [width,setWidth]=useState(760);
  useLayoutEffect(()=>{
    const element=wrapper.current;
    if(!element)return;
    const update=()=>setWidth(Math.round(element.getBoundingClientRect().width)||760);
    update();
    const observer=new ResizeObserver(update);observer.observe(element);
    return()=>observer.disconnect();
  },[]);
  const geometry=useMemo(()=>roadGeometry(width,stations.length),[width,stations.length]);
  useLayoutEffect(()=>{if(canvas.current)drawScene(canvas.current,geometry,stations,window.devicePixelRatio||1);},[geometry,stations]);
  const active=Math.max(0,stations.findIndex(n=>n.id===selectedId));
  useEffect(()=>{
    const element=traveler.current;
    if(!element)return;
    const from=position.current??active;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration=reduced?0:Math.min(1200,340+Math.abs(active-from)*135);
    const start=performance.now();
    let frame;
    function animate(now){
      const t=duration?Math.min(1,(now-start)/duration):1;
      const ease=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
      const value=from+(active-from)*ease;
      const p=geometry.point(value);
      position.current=value;
      element.style.transform="translate3d("+p.x+"px,"+p.y+"px,0)";
      if(t<1)frame=requestAnimationFrame(animate);
    }
    frame=requestAnimationFrame(animate);
    return()=>cancelAnimationFrame(frame);
  },[active,geometry]);
  return <div className={"sv-road-viewport"+(expanded?" sv-road-expanded":"")} data-road-viewport tabIndex={0} aria-label="Scrollable 3D road, start to destination">
    <div ref={wrapper} className="sv-road-scene" style={{height:geometry.height}}>
      <canvas ref={canvas} className="sv-road-canvas" aria-hidden="true"/>
      <div ref={traveler} className="sv-road-traveler" aria-hidden="true"><span/></div>
      <ol className="sv-road-stations" aria-label="Milestones in learning order">
        {stations.map((node,i)=>{
          const p=geometry.point(i);
          const side=geometry.compact?"right":i%2===0?"left":"right";
          const state=states[node.status]||states.preview;
          const StateIcon=state.icon,Icon=stationIcon(node);
          const chosen=node.id===selectedId;
          const terminal=node.kind!=="module";
          const labelWidth=geometry.compact?Math.max(125,width*.59):Math.min(250,width*.40);
          const anchor=side==="left"?Math.max(12,p.x-geometry.half-labelWidth-22):Math.min(width-labelWidth-12,p.x+geometry.half+22);
          return <li key={node.id} className={"sv-road-stop sv-road-"+side+(chosen?" sv-road-selected":"")+(terminal?" sv-road-terminal":"")} style={{"--stop-x":p.x+"px","--stop-y":p.y+"px","--label-x":anchor+"px","--label-w":labelWidth+"px","--stop-color":terminal?"#165b59":state.color,"--stop-delay":Math.min(i*65,450)+"ms"}}>
            <div className="sv-road-pin" aria-hidden="true"><span><Icon size={terminal?23:21} strokeWidth={2}/></span><i/></div>
            <button id={"sv-journey-"+roleId+"-"+node.id} className="sv-road-sign" type="button" aria-pressed={chosen} onClick={()=>onSelect(node.id)} aria-label={(terminal?"":"Step "+node.number+": ")+node.title+(plan?", "+state.text:"")}>
              <span className="sv-road-sign-top"><span>{node.kind==="start"?"START":node.kind==="finish"?"DESTINATION":"STEP "+String(node.number).padStart(2,"0")}</span>{node.current&&<span className="sv-road-current-label">{node.kind==="finish"?"Reached":"You are here"}</span>}</span>
              <span className="sv-road-sign-title">{node.kind==="finish"?"Finish the learning path":node.title}</span>
              {node.kind==="module"&&<span className="sv-road-sign-meta"><Clock size={12}/>{node.hours}h <span>·</span> {node.topics.length} topics</span>}
              <span className="sv-road-sign-bottom">{!terminal&&plan?<span className="sv-road-state"><StateIcon size={13}/>{state.text}</span>:<span>{node.kind==="start"?"Begin journey":node.kind==="finish"?"Learning goal":"View milestone"}</span>}<ArrowRight size={15}/></span>
            </button>
          </li>;
        })}
      </ol>
    </div>
  </div>;
}
