import { Check, X, RotateCcw, ArrowUpRight, BookOpen, Play, Copy } from "lucide-react";
import { useId, useState } from "react";
import { api, errorText } from "../state";

/* A five-question reading check. Answers are graded by the backend. */
function ReadingQuiz({ roleId, moduleId, topic }) {
  const questions = topic.questions || [];
  const radioPrefix = useId();
  const [answers, setAnswers] = useState({});
  const [grade, setGrade] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const answered = questions.filter(q => Number.isInteger(answers[q.id])).length;

  if (!questions.length) return null;

  async function submit() {
    if (busy || answered !== questions.length) return;
    setBusy(true);
    setError("");
    try {
      const endpoint = "/lessons/" + encodeURIComponent(roleId) + "/" +
        encodeURIComponent(moduleId) + "/topics/" + encodeURIComponent(topic.id) + "/quiz";
      const { data } = await api.post(endpoint, { answers });
      setGrade(data);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-9 border-t border-line pt-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-ink">Check your understanding</h3>
          <p className="mt-1 text-sm text-muted">Choose one correct answer for each question.</p>
        </div>
        <span className="text-xs font-medium tabular-nums text-muted">
          {answered} of {questions.length} answered
        </span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sage">
        <div className="h-full rounded-full bg-brand transition-all duration-300 motion-reduce:transition-none"
          style={{ width: (answered / questions.length * 100) + "%" }} />
      </div>

      <div className="mt-3 divide-y divide-line">
        {questions.map((q, index) => {
          const feedback = grade?.results.find(item => item.id === q.id);
          return (
            <fieldset key={q.id} disabled={busy || !!grade} className="min-w-0 py-5">
              <legend className="sr-only">Question {index + 1}: {q.prompt}</legend>
              <p className="flex gap-2.5 text-sm font-bold leading-7 text-ink">
                <span className="shrink-0 text-brand">{index + 1}.</span>
                <span>{q.prompt}</span>
              </p>
              <div className="mt-3 space-y-2">
                {q.options.map((option, i) => {
                  const selected = answers[q.id] === i;
                  const correct = feedback?.expected === i;
                  const wrong = feedback && selected && !correct;
                  const style = correct ? "border-brand bg-sage text-brand" :
                    wrong ? "border-[#d8a6a0] bg-[#fff4f2] text-[#803d36]" :
                    selected ? "border-brand/60 bg-sage/60 text-ink" :
                    "border-line bg-white text-muted hover:border-brand/50";
                  return (
                    <label key={i} className={"flex min-h-11 items-start gap-3 rounded-lg border p-3 text-sm leading-6 transition-colors " + style + (!grade && !busy ? " cursor-pointer" : "")}>
                      <input type="radio" className="mt-1 shrink-0 accent-brand"
                        name={radioPrefix + "-" + q.id} checked={selected}
                        onChange={() => { setAnswers(prev => ({ ...prev, [q.id]: i })); setError(""); }} />
                      <span className="min-w-0 flex-1 break-words">{option}</span>
                      {correct && <Check size={17} className="mt-1 shrink-0" aria-label="Correct answer" />}
                      {wrong && <X size={17} className="mt-1 shrink-0" aria-label="Incorrect selection" />}
                    </label>
                  );
                })}
              </div>
              {feedback && <p className="mt-3 border-l-2 border-mint pl-3 text-sm leading-7 text-muted">
                <strong className="text-ink">{feedback.correct ? "Correct. " : "Not quite. "}</strong>
                {feedback.explanation}
              </p>}
            </fieldset>
          );
        })}
      </div>

      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
      {grade ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-sage p-4" aria-live="polite">
          <div>
            <p className="text-lg font-bold text-brand">{grade.score} / {grade.total} correct</p>
            <p className="mt-1 text-xs text-muted">Review the explanations before moving on.</p>
          </div>
          <button type="button" onClick={() => { setAnswers({}); setGrade(null); setError(""); }}
            className="inline-flex items-center gap-2 rounded-lg border border-brand/25 bg-white px-4 py-2.5 text-sm font-bold text-brand hover:border-brand">
            <RotateCcw size={16} /> Try again
          </button>
        </div>
      ) : (
        <button type="button" disabled={busy || answered !== questions.length}
          onClick={submit}
          className="rounded-lg bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50">
          {busy ? "Checking…" : "Check answers"}
        </button>
      )}
    </section>
  );
}

function ReadOnlyCode({ code, language }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true); setFailed(false);
    } catch { setFailed(true); }
  }
  return (
    <div className="my-6 overflow-hidden rounded-xl bg-[#152b2b] text-[#e4f5ee]">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-xs">
        <span>{language || "Code example"}</span>
        <button type="button" onClick={copy} className="inline-flex items-center gap-2 text-white">
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {failed ? "Select code to copy" : copied ? "Copied" : "Copy code"}
        </button>
      </div>
      <pre tabIndex={0} className="max-w-full overflow-x-auto whitespace-pre p-4 text-xs leading-7 sm:p-5 sm:text-sm">
        <code className="font-mono">{code}</code>
      </pre>
    </div>
  );
}

export default function TopicReading({ topic, roleId, moduleId }) {
  const reading = topic.reading;
  const definition = reading?.definition || topic.explanation;
  const paragraphs = reading?.paragraphs || [topic.guide?.concept, topic.guide?.example, topic.guide?.mistake].filter(Boolean);
  const reference = reading?.reference || { title: "Original reference", url: topic.source };
  const video = reading?.video;
  return (
    <>
      <p className="mt-3 text-base font-medium leading-8 text-ink">{definition}</p>

      <div className="mt-6 space-y-5">
        {paragraphs.map((paragraph, i) => (
          <p key={i} className="whitespace-pre-line break-words text-sm leading-[1.95] text-muted sm:text-[15px]">
            {paragraph}
          </p>
        ))}
      </div>

      {/* Static examples only, never an editor, assignment or practice form. */}
      {topic.id !== "applied" && topic.code && (
        <ReadOnlyCode code={topic.code} language={topic.language} />
      )}

      <ReadingQuiz key={topic.id} topic={topic} roleId={roleId} moduleId={moduleId} />

      <section className="mt-8 border-t border-line pt-6">
        <h3 className="text-lg font-bold text-ink">Continue learning</h3>
        <div className="mt-3 space-y-2">
          {reference.url && (
            <a href={reference.url} target="_blank" rel="noreferrer"
              className="group flex items-center gap-3 rounded-xl border border-line p-3.5 text-brand transition-colors hover:border-brand/50 hover:bg-canvas">
              <BookOpen size={20} className="shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">Original reference</p>
                <p className="mt-1 break-words text-sm font-bold">{reference.title}</p>
              </div>
              <ArrowUpRight size={17} className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          )}
          {video?.url && (
            <a href={video.url} target="_blank" rel="noreferrer"
              className="group flex items-center gap-3 rounded-xl border border-line p-3.5 transition-colors hover:border-brand/50 hover:bg-canvas">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fce9e7] text-[#b7342a]">
                <Play size={17} fill="currentColor" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">YouTube · {video.publisher}</p>
                <p className="mt-1 break-words text-sm font-bold text-ink">{video.title}</p>
              </div>
              <ArrowUpRight size={17} className="shrink-0 text-brand transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          )}
        </div>
      </section>
    </>
  );
}
