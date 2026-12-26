import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, ClipboardList, ExternalLink, Github, Globe, Search, Rocket } from "lucide-react";
import { useApp } from "../state";
import { Btn, Heading, field, panel } from "./Shared";

const levels = ["All", "Beginner", "Intermediate", "Advanced"];
const labels = { "not-started": "Not started", "in-progress": "In progress", completed: "Completed" };
const levelStyle = {
  Beginner: "bg-sage text-brand",
  Intermediate: "bg-amber-50 text-amber-800",
  Advanced: "bg-indigo-50 text-indigo-700",
};
function Level({ value }) {
  return <span className={"inline-flex rounded-full px-3 py-1 text-xs font-bold " + levelStyle[value]}>{value}</span>;
}
function initialRecord(record = {}) {
  let repo = false;
  try { repo = /^(github\.com|gitlab\.com|bitbucket\.org)$/i.test(new URL(record.url).hostname); } catch {}
  return {
    status: record.status || "not-started",
    repoUrl: record.repoUrl ?? (repo ? record.url : "") ?? "",
    liveUrl: record.liveUrl ?? (!repo ? record.url : "") ?? "",
    completedSteps: record.completedSteps || [],
  };
}
function Stack({ items }) {
  return <div className="flex flex-wrap gap-2">{items.map((item) => <span key={item} className="rounded-md border border-line px-2.5 py-1 text-xs font-medium text-muted">{item}</span>)}</div>;
}
function ProgressTrack({ count, total }) {
  return <div className="space-y-2">
    <div className="flex justify-between gap-2 text-xs font-medium text-muted"><span>Checklist</span><span>{count}/{total} steps</span></div>
    <div className="h-2 rounded-full bg-sage overflow-hidden" role="progressbar" aria-label="Project checklist" aria-valuemin={0} aria-valuemax={total} aria-valuenow={count}><div className="h-full rounded-full bg-brand transition-all" style={{ width: (count / total * 100) + "%" }} /></div>
  </div>;
}
function Guide({ project, role, onBack }) {
  const { state, saveProject } = useApp();
  const id = role.id + ":" + project.id;
  const [draft, setDraft] = useState(() => initialRecord(state.projects[id]));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const count = project.steps.filter((s) => draft.completedSteps.includes(s.id)).length;
  const dirty = JSON.stringify(draft) !== JSON.stringify(initialRecord(state.projects[id]));
  function change(key, value) {
    setDraft((old) => ({ ...old, [key]: value }));
    setMessage("");
  }
  function toggle(step) {
    setDraft((old) => {
      const checked = old.completedSteps.includes(step);
      const completedSteps = checked ? old.completedSteps.filter((s) => s !== step) : [...old.completedSteps, step];
      return { ...old, completedSteps, status: old.status === "not-started" && !checked ? "in-progress" : old.status };
    });
    setMessage("");
  }
  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const record = { ...draft, repoUrl: draft.repoUrl.trim(), liveUrl: draft.liveUrl.trim(), url: draft.liveUrl.trim() || draft.repoUrl.trim() };
    try {
      const ok = await saveProject(id, record);
      if (ok) {
        setDraft(initialRecord(record));
        setMessage("Progress saved.");
      } else setMessage("Could not save progress. Check the notification and try again.");
    } finally { setSaving(false); }
  }
  return <>
    <button type="button" onClick={() => { if (!dirty || window.confirm("Leave without saving your project changes?")) onBack(); }} className="inline-flex gap-2 items-center text-sm font-bold text-brand mb-5"><ArrowLeft size={17}/> All project ideas</button>
    <Heading title={project.name}><span className="inline-flex items-center gap-3 flex-wrap"><Level value={project.difficulty}/>{project.description}</span></Heading>
    <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)] items-start">
      <div className="space-y-5">
        <section className={panel}>
          <h2 className="font-bold text-lg mb-4">Recommended technology stack</h2><Stack items={project.stack}/>
        </section>
        <section className={panel}>
          <div className="flex gap-3 items-center mb-3"><ClipboardList className="text-brand" size={22}/><h2 className="font-bold text-xl">Build from start to finish</h2></div>
          <ProgressTrack count={count} total={project.steps.length}/>
          <ol className="mt-6 space-y-0">
            {project.steps.map((step, i) => {
              const checked = draft.completedSteps.includes(step.id);
              return <li className="relative flex gap-3 pb-5 last:pb-0" key={step.id}>
                {i < project.steps.length - 1 && <span className="absolute top-8 bottom-0 left-[15px] w-px bg-line" aria-hidden="true"/>}
                <div className={"relative shrink-0 w-8 h-8 rounded-full grid place-items-center font-bold text-xs " + (checked ? "bg-brand text-white" : "bg-sage text-brand")}>{checked ? <CheckCircle2 size={17}/> : i+1}</div>
                <label className={"flex-1 flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors " + (checked ? "border-mint bg-sage/50" : "border-line hover:bg-sage/30")}>
                  <div className="flex-1 min-w-0">
                    <span className="font-bold text-sm">{step.title}</span>
                    {step.description && <p className="text-xs text-muted leading-relaxed mt-1">{step.description}</p>}
                  </div>
                  <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-brand" checked={checked} disabled={saving} onChange={() => toggle(step.id)} aria-label={"Complete " + step.title}/>
                </label>
              </li>;
            })}
          </ol>
        </section>
        <section className={panel}>
          <div className="flex items-center gap-3 mb-2"><Rocket className="text-brand" size={22}/><h2 className="font-bold text-xl">Publish your project</h2></div>
          <p className="font-semibold text-brand text-sm mb-4">{project.deployment.platform}</p>
          <ol className="space-y-4">{project.deployment.instructions.map((line,i) => <li key={line} className="flex gap-3 text-sm leading-relaxed text-muted"><span className="bg-sage text-brand font-bold rounded-full w-7 h-7 grid place-items-center shrink-0">{i+1}</span><span>{line}</span></li>)}</ol>
          {project.deployment.url && <a className="inline-flex mt-5 gap-2 items-center text-brand font-bold text-sm hover:underline" href={project.deployment.url} target="_blank" rel="noreferrer">Official publishing guide <ExternalLink size={15}/></a>}
        </section>
      </div>
      <aside className={panel + " space-y-5 xl:sticky xl:top-24"}>
        <h2 className="font-bold text-xl">Your project progress</h2>
        <label className="block text-sm font-bold">Project status<select className={field+" mt-2"} value={draft.status} disabled={saving} onChange={(e)=>change("status",e.target.value)}>{Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
        <label className="block text-sm font-bold"><span className="flex gap-2 items-center"><Github size={17}/> Source repository URL</span><input className={field+" mt-2"} value={draft.repoUrl} type="url" maxLength={2000} disabled={saving} onChange={(e)=>change("repoUrl",e.target.value)} placeholder="https://github.com/username/project"/></label>
        <label className="block text-sm font-bold"><span className="flex gap-2 items-center"><Globe size={17}/> Live deployment / portfolio URL</span><input className={field+" mt-2"} value={draft.liveUrl} type="url" maxLength={2000} disabled={saving} onChange={(e)=>change("liveUrl",e.target.value)} placeholder="https://your-project.example"/></label>
        <p className="text-xs text-muted">Links are optional. For a non-web project, share a report, prototype or recording rather than deploying a server.</p>
        {draft.status === "completed" && count < project.steps.length && <p className="text-xs text-amber-800 bg-amber-50 rounded-lg p-3">Some checklist items are unfinished. Verify each item before presenting this project as complete.</p>}
        <Btn type="submit" disabled={saving} className="w-full">{saving ? "Saving…" : "Save project progress"}</Btn>
        {message && <p role="status" className="text-sm text-muted">{message}</p>}
        {dirty && !saving && <p className="text-xs text-muted">You have unsaved changes.</p>}
      </aside>
    </form>
  </>;
}
export default function GuidedProjects({role}) {
  const { state } = useApp();
  const [selected, setSelected] = useState(null);
  const [level, setLevel] = useState("All");
  const [query, setQuery] = useState("");
  const project = role.projects.find((p) => p.id === selected);
  if (project) return <Guide key={project.id} project={project} role={role} onBack={()=>setSelected(null)}/>;
  const visible = [...role.projects].sort((a,b)=>levels.indexOf(a.difficulty)-levels.indexOf(b.difficulty)).filter((p)=>(level==="All" || p.difficulty===level) && [p.name,p.description,...p.stack].join(" ").toLowerCase().includes(query.toLowerCase().trim()));
  const complete = role.projects.filter((p)=>state.projects[role.id+":"+p.id]?.status==="completed").length;
  return <>
    <Heading title="Build real projects">{role.name || role.title} · {role.projects.length} project ideas · {complete} completed</Heading>
    <div className="flex flex-wrap items-center gap-3 mb-6">
      <div className="flex flex-wrap gap-1 rounded-xl border border-line p-1 bg-white" aria-label="Difficulty filter">{levels.map((item)=><button key={item} type="button" aria-pressed={item===level} onClick={()=>setLevel(item)} className={"rounded-lg px-3 py-2 text-xs font-bold transition-colors "+(level===item?"bg-brand text-white":"text-muted hover:bg-sage")}>{item}</button>)}</div>
      <label className="relative flex-1 min-w-[180px] max-w-sm sm:ml-auto"><Search size={17} className="absolute left-3 top-3.5 text-muted"/><input aria-label="Search projects" className={field+" pl-10"} placeholder="Search projects or tools" value={query} onChange={(e)=>setQuery(e.target.value)}/></label>
    </div>
    <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
      {visible.map((p)=>{
        const record=initialRecord(state.projects[role.id+":"+p.id]);
        const count=p.steps.filter(s=>record.completedSteps.includes(s.id)).length;
        return <section key={p.id} className={panel+" flex flex-col gap-4 hover:border-mint transition-colors"}>
          <div className="flex items-center justify-between gap-2"><Level value={p.difficulty}/><span className="text-xs font-medium text-muted">{labels[record.status]}</span></div>
          <div><h2 className="font-bold text-xl mb-2">{p.name}</h2><p className="text-sm text-muted leading-relaxed">{p.description}</p></div>
          <Stack items={p.stack}/>
          <div className="mt-auto pt-2 space-y-4"><ProgressTrack count={count} total={p.steps.length}/><Btn variant="secondary" className="w-full" onClick={()=>setSelected(p.id)}>{record.status==="not-started" ? "View project guide" : "Continue project"}<ArrowRight size={17}/></Btn></div>
        </section>;
      })}
    </div>
    {!visible.length && <p className={panel+" text-muted"}>No projects match your filters.</p>}
  </>;
}
