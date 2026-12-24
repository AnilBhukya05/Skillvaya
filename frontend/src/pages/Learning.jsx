import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  RefreshCw,
} from "lucide-react";
import { api, errorText, useApp } from "../state";
import { roleById } from "../catalog";
import { isEligible } from "../data/planner.mjs";
import { Btn, Empty, panel } from "../components/Shared";
import LearningExam from "../components/LearningExam";
import TopicReading from "../components/TopicReading";

const topicsKey = (email, roleId, moduleId) =>
  "skillvaya-reading:" +
  [email || "demo", roleId, moduleId].map(encodeURIComponent).join(":");

function readProgress(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value)
      ? value.filter((x) => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function LessonReader({ lesson, roleId, accountKey, initialView }) {
  const reduced = useReducedMotion();
  const { notify } = useApp();
  const readerRef = useRef(null);
  const key = topicsKey(accountKey, roleId, lesson.moduleId);
  const [read, setRead] = useState(() => {
    const current = readProgress(key);
    // Earlier downloadable V3 used per-module topic IDs instead of shared IDs.
    const legacy = readProgress("sv-lesson-read-v1:" +
      [accountKey || "demo", roleId, lesson.moduleId].map(encodeURIComponent).join(":"));
    return [...new Set([...current, ...lesson.topics.filter(t => t.legacyId && legacy.includes(t.legacyId)).map(t => t.id)])];
  });
  const [view, setView] = useState(initialView);
  const initialIndex = lesson.topics.findIndex((t) => !read.includes(t.id));
  const [index, setIndex] = useState(() =>
    initialIndex === -1 ? 0 : initialIndex,
  );
  const topic = lesson.topics[index];
  const count = lesson.topics.filter((t) => read.includes(t.id)).length;
  const percent = Math.round((count / lesson.topics.length) * 100);
  function select(next) {
    setView("lesson");
    setIndex(next);
    readerRef.current?.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  function markAndContinue() {
    const next = [...new Set([...read, topic.id])];
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      notify("Topic progress could not be saved on this browser.");
    }
    setRead(next);
    if (index < lesson.topics.length - 1) select(index + 1);
  }
  const completed = read.includes(topic.id);
  const goExam = (kind) => {
    setView(kind);
    readerRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  };
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand"
          to={"/app/roadmap/module/" + lesson.moduleId}
        >
          <ArrowLeft size={17} /> Module details
        </Link>
        <span className="rounded-full bg-sage px-3 py-1.5 text-xs font-bold text-brand">
          {lesson.mode === "course" ? lesson.level : "Resource-guided module"}
        </span>
      </div>
      <div className="relative overflow-hidden rounded-2xl border border-line bg-white px-6 py-7 sm:px-8 mb-6">
        <p className="text-xs font-semibold text-brand">
          {lesson.roleName} / Learning
        </p>
        <h1 className="mt-2 max-w-4xl text-3xl sm:text-[2.5rem] leading-tight tracking-[-0.04em] font-bold text-ink">
          {lesson.title}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">
          {lesson.objective}
        </p>
        <div className="mt-6 max-w-lg">
          <div className="mb-2 flex items-center justify-between gap-4 text-xs font-medium">
            <span>
              {count} of {lesson.topics.length} topics read
            </span>
            <span>{percent}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Topics read"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-2 rounded-full bg-sage overflow-hidden"
          >
            <motion.div
              className="h-full rounded-full bg-brand"
              animate={{ width: percent + "%" }}
              initial={false}
              transition={{ duration: reduced ? 0 : 0.35 }}
            />
          </div>
          <p className="mt-2 text-[11px] text-muted">
            Topic reading progress is saved on this browser. Your roadmap
            completion stays in your account.
          </p>
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(220px,0.7fr)_minmax(0,2fr)]">
        <aside className="min-w-0">
          <nav
            aria-label="Lesson topics"
            className={panel + " xl:sticky xl:top-24"}
          >
            <h2 className="font-bold text-ink mb-4">Lesson contents</h2>
            <ol className="space-y-1 max-h-[56vh] overflow-y-auto pr-1">
              {lesson.topics.map((item, i) => (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={view === "lesson" && index === i ? "step" : undefined}
                    onClick={() => select(i)}
                    className={
                      "flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left text-sm transition-colors " +
                      (view === "lesson" && index === i
                        ? "bg-sage font-semibold text-brand"
                        : "text-muted hover:bg-canvas")
                    }
                  >
                    <span
                      className={
                        "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border text-xs " +
                        (read.includes(item.id)
                          ? "bg-brand text-white border-brand"
                          : "border-line bg-white text-brand")
                      }
                    >
                      {read.includes(item.id) ? <Check size={13} /> : i + 1}
                    </span>
                    <span>{item.title.replace(/^Applied lab:/, "Worked application:")}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="mt-4 space-y-3 border-t border-line pt-4">
              <button type="button" onClick={() => goExam("module")} className="flex w-full items-center justify-between gap-2 text-sm font-bold text-brand">
                Module test <ArrowRight size={16} />
              </button>
              <button type="button" onClick={() => goExam("final")} className="flex w-full items-center justify-between gap-2 text-sm font-bold text-brand">
                Career final test <ArrowRight size={16} />
              </button>
              <Link to={"/app/assessments/" + lesson.moduleId} className="block text-xs font-medium text-muted underline">
                Original roadmap knowledge check
              </Link>
            </div>
          </nav>
        </aside>
        <div ref={readerRef} className="min-w-0 scroll-mt-24">
          {view !== "lesson" ? (
            <LearningExam key={view} roleId={roleId}
              moduleId={view === "final" ? "final" : lesson.moduleId}
              accountKey={accountKey} onBack={() => setView("lesson")} />
          ) : <>
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={topic.id}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: reduced ? 0 : 0.18 }}
              className={panel + " min-w-0 space-y-6"}
            >
              <div>
                <p className="text-xs text-muted">
                  Topic {index + 1} of {lesson.topics.length}
                </p>
                <h2 className="mt-2 text-[1.55rem] sm:text-2xl font-bold leading-snug tracking-tight">
                  {topic.title.replace(/^Applied lab:/, "Worked application:")}
                </h2>
              </div>
              <TopicReading key={topic.id} topic={topic} roleId={roleId} moduleId={lesson.moduleId} />
              <div className="flex flex-wrap gap-3 items-center justify-between border-t border-line pt-5">
                <Btn
                  variant="secondary"
                  disabled={index === 0}
                  onClick={() => select(index - 1)}
                >
                  <ArrowLeft size={16} /> Previous
                </Btn>
                {index === lesson.topics.length - 1 && completed ? (
                  <Btn onClick={() => goExam("module")}>
                    Take module test <ArrowRight size={16} />
                  </Btn>
                ) : (
                  <Btn onClick={markAndContinue}>
                    {index === lesson.topics.length - 1
                      ? "Mark topic as read"
                      : completed
                        ? "Next topic"
                        : "Mark read & continue"}{" "}
                    <ArrowRight size={16} />
                  </Btn>
                )}
              </div>
            </motion.article>
          </AnimatePresence>
          {count === lesson.topics.length && (
            <div className="mt-5 rounded-2xl border border-brand/20 bg-sage p-5 sm:p-6">
              <h3 className="font-bold text-brand">
                You've read all topics in this module.
              </h3>
              <p className="text-sm leading-7 mt-2 text-muted">
                Take the module test to check your understanding. Your existing roadmap knowledge check and completion controls remain available.
              </p>
              <div className="flex flex-wrap gap-3 mt-4">
                <Btn onClick={() => goExam("module")}>
                  Take module test <ArrowRight size={16} />
                </Btn>
                <Btn
                  to={"/app/roadmap/module/" + lesson.moduleId}
                  variant="secondary"
                >
                  Module details
                </Btn>
              </div>
            </div>
          )}
          </>}
        </div>
      </div>
    </>
  );
}

export default function Learning() {
  const { moduleId } = useParams();
  const [params] = useSearchParams();
  const initialView = ["module", "final"].includes(params.get("view")) ? params.get("view") : "lesson";
  const { state } = useApp();
  const roleId = state.plan?.roleId;
  const role = useMemo(() => roleById(roleId), [roleId]);
  const step = state.plan?.steps.find((s) => s.id === moduleId);
  const eligible = step && isEligible(state.plan, step);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ key: null, phase: "loading" });
  const requestKey = roleId + ":" + moduleId;
  useEffect(() => {
    if (!roleId || !moduleId || !eligible) return;
    const controller = new AbortController();
    setResult({ key: requestKey, phase: "loading" });
    api
      .get(
        "/lessons/" +
          encodeURIComponent(roleId) +
          "/" +
          encodeURIComponent(moduleId),
        { signal: controller.signal },
      )
      .then((response) => {
        if (!controller.signal.aborted)
          setResult({
            key: requestKey,
            phase: "success",
            lesson: response.data,
          });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({
            key: requestKey,
            phase: "error",
            message: errorText(error),
          });
      });
    return () => controller.abort();
  }, [roleId, moduleId, eligible, attempt, requestKey]);
  if (!role || !step)
    return (
      <Empty
        title="Choose a career roadmap first"
        to="/app/roadmap"
        action="My roadmap"
      />
    );
  if (!eligible)
    return (
      <Empty
        title="Complete the earlier prerequisites first"
        description="Return to your roadmap to find your next available step."
        to="/app/roadmap"
        action="My roadmap"
      />
    );
  if (result.key !== requestKey || result.phase === "loading")
    return (
      <div role="status" className="space-y-4">
        <p className="text-sm text-brand">Loading your lesson…</p>
        <div className="rounded-2xl bg-sage h-36 animate-pulse motion-reduce:animate-none" />
        <div className="rounded-2xl bg-white border border-line h-64 animate-pulse motion-reduce:animate-none" />
      </div>
    );
  if (result.phase === "error" || !result.lesson?.topics?.length)
    return (
      <div className={panel}>
        <h1 className="text-xl font-bold">Could not load this lesson</h1>
        <p className="text-sm leading-7 mt-3 text-muted">
          {result.message || "The lesson response is empty."} Make sure your
          backend is running with the learning API update.
        </p>
        <div className="mt-4 flex gap-3 flex-wrap">
          <Btn onClick={() => setAttempt((x) => x + 1)}>
            Retry <RefreshCw size={16} />
          </Btn>
          <Btn variant="secondary" to={"/app/roadmap/module/" + moduleId}>
            Module details
          </Btn>
        </div>
      </div>
    );
  return (
    <LessonReader
      key={requestKey + ":" + state.profile?.email + ":" + initialView}
      initialView={initialView}
      lesson={result.lesson}
      roleId={roleId}
      accountKey={state.profile?.email}
    />
  );
}
