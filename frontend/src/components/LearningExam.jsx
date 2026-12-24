import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Btn, panel } from "./Shared";
import { api, errorText } from "../state";

export default function LearningExam({ roleId, moduleId, accountKey, onBack }) {
  const reduced = useReducedMotion();
  const path = "/learning-assessment/" + encodeURIComponent(roleId) + "/" + encodeURIComponent(moduleId);
  const historyKey = "sv-learning-score-v2:" + [accountKey || "demo", roleId, moduleId].map(encodeURIComponent).join(":");
  const [exam, setExam] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [answers, setAnswers] = useState({});
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [saveWarning, setSaveWarning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [previous, setPrevious] = useState(() => {
    try { return JSON.parse(localStorage.getItem(historyKey) || "null"); }
    catch { return null; }
  });
  useEffect(() => {
    const controller = new AbortController();
    setExam(null); setError("");
    api.get(path, { signal: controller.signal })
      .then(r => { if (!controller.signal.aborted) setExam(r.data); })
      .catch(e => { if (!controller.signal.aborted) setError(errorText(e)); });
    return () => controller.abort();
  }, [path, attempt]);
  async function submit() {
    if (busy || !exam || Object.keys(answers).length !== exam.questions.length) return;
    setBusy(true); setError("");
    try {
      const r = await api.post(path + "/grade", { answers });
      setResult(r.data);
      const summary = { score:r.data.score,total:r.data.total,percent:r.data.percent,passed:r.data.passed,at:new Date().toISOString() };
      setPrevious(summary);
      try { localStorage.setItem(historyKey, JSON.stringify(summary)); }
      catch { setSaveWarning(true); }
    } catch(e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }
  if (!exam) return <div className={panel} aria-live="polite">
    {error ? <><p className="text-sm text-red-700">{error}</p><Btn className="mt-3" onClick={()=>setAttempt(x=>x+1)}>Retry</Btn></> : <p className="text-sm text-muted">Loading assessment…</p>}
    <button type="button" onClick={onBack} className="mt-4 block text-sm font-semibold text-brand underline">Back to lessons</button>
  </div>;
  const question = exam.questions[index];
  const answered = exam.questions.filter(q => Object.hasOwn(answers, q.id)).length;
  const complete = answered === exam.questions.length;
  return (
    <section className={panel + " space-y-5"}>
      <button type="button" onClick={onBack} className="text-sm font-semibold text-brand underline">Back to lessons</button>
      <div>
        <h2 className="text-2xl font-bold text-ink">{exam.title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{exam.questions.length} questions · {exam.passPercent}% passing score. Answer all questions, then submit to see your score and explanations.</p>
        {previous && !result && <p className="mt-2 text-xs text-muted">Last attempt on this browser: {previous.score}/{previous.total} ({previous.percent}%)</p>}
      </div>
      {result ? <>
        <div aria-live="polite" className="rounded-xl border border-line bg-sage p-5">
          <p className="text-sm font-semibold text-brand">{result.passed ? "Passed" : "Needs more practice"}</p>
          <p className="mt-1 text-4xl font-bold text-ink">{result.percent}%</p>
          <p className="mt-2 text-sm text-muted">{result.score} correct of {result.total}. Passing knowledge checks does not automatically mark the roadmap complete.</p>
          {saveWarning && <p className="mt-2 text-xs text-amber-800">Your result could not be saved on this browser.</p>}
        </div>
        <div className="space-y-3">
          <h3 className="font-bold">Review your answers</h3>
          {result.results.map(r => <article key={r.id} className="rounded-xl border border-line p-4">
            <p className={"text-xs font-semibold " + (r.correct ? "text-brand" : "text-amber-800")}>{r.correct ? "Correct" : "Review"} · {r.moduleTitle}</p>
            <h4 className="mt-2 font-semibold text-sm">{r.prompt}</h4>
            <p className="mt-2 text-sm text-muted">Your choice: {r.selected}</p>
            {!r.correct && <p className="mt-1 text-sm text-brand">Correct choice: {r.expected}</p>}
            <p className="mt-2 text-sm leading-6">{r.explanation}</p>
          </article>)}
        </div>
        <Btn onClick={() => {setAnswers({});setIndex(0);setResult(null);setError("");}}>Retake test</Btn>
      </> : <>
        <div className="flex justify-between text-xs font-semibold text-muted"><span>{answered}/{exam.questions.length} answered</span><span>Question {index+1}/{exam.questions.length}</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-sage" role="progressbar" aria-label="Questions answered" aria-valuenow={answered} aria-valuemax={exam.questions.length} aria-valuemin={0}>
          <motion.div initial={false} animate={{width:100*answered/exam.questions.length+"%"}} transition={{duration:reduced?0:0.35}} className="h-full rounded-full bg-brand"/>
        </div>
        <nav aria-label="Assessment questions" className="flex flex-wrap gap-2">
          {exam.questions.map((q,i) => <button type="button" key={q.id} disabled={busy} aria-current={index===i?"step":undefined}
            aria-label={"Question "+(i+1)+(Object.hasOwn(answers,q.id)?", answered":"")}
            onClick={()=>setIndex(i)}
            className={"grid size-8 place-items-center rounded-md border text-xs font-semibold "+(i===index?"bg-brand text-white border-brand":Object.hasOwn(answers,q.id)?"bg-sage text-brand border-brand/30":"bg-white border-line text-muted")}>{i+1}</button>)}
        </nav>
        <motion.div key={question.id} initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}}>
          <p className="text-xs text-muted">{question.moduleTitle} · {question.topicTitle}</p>
          <fieldset className="mt-3 space-y-3" disabled={busy}>
            <legend className="mb-3 text-lg font-semibold leading-7">{question.prompt}</legend>
            {question.options.map((option,i)=><label key={i} className={"flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm leading-6 "+(answers[question.id]===i?"border-brand bg-sage":"border-line bg-white")}>
              <input type="radio" name={question.id} checked={answers[question.id]===i} onChange={()=>setAnswers(a=>({...a,[question.id]:i}))} className="mt-1 accent-brand" />
              <span>{option}</span>
            </label>)}
          </fieldset>
        </motion.div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <Btn variant="secondary" disabled={index===0||busy} onClick={()=>setIndex(i=>i-1)}>Previous</Btn>
          {index<exam.questions.length-1 && <Btn variant="secondary" disabled={busy} onClick={()=>setIndex(i=>i+1)}>Next question</Btn>}
          <Btn className="ml-auto" disabled={!complete||busy} onClick={submit}>{busy?"Grading…":"Submit test"}</Btn>
        </div>
        {!complete && <p className="text-xs text-muted">Answer every question before submitting.</p>}
      </>}
    </section>
  );
}
