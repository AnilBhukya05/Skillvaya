import { useMemo, useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ReactFlow, Background, Controls, Position } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  CalendarDays,
  Lock,
  Layers,
  Route,
  BookOpen,
  Target,
  FolderKanban,
  ChevronRight,
  ClipboardCheck,
  Download,
  Trash2,
  Link2,
  Activity,
  Info,
} from "lucide-react";
import { useApp, quizzes, errorText } from "../state";
import { roleById } from "../catalog";
import { progressOf, isEligible } from "../data/planner.mjs";
import {
  Btn,
  Heading,
  Empty,
  panel,
  field,
  ResourceCard,
  iconFor,
} from "../components/Shared";
import {
  Counter,
  ProgressBar,
  Reveal,
  Stagger,
  StaggerItem,
} from "../components/Motion";

function usePlan() {
  const app = useApp(),
    plan = app.state.plan,
    role = roleById(plan?.roleId);
  return { ...app, plan, role, progress: progressOf(plan) };
}
function NoPlan() {
  return (
    <Empty
      title="Your next chapter begins here"
      description="Choose a career and personalize a roadmap to open your learning workspace."
      action="Build my roadmap"
      to="/onboarding"
    />
  );
}
const names = {
  completed: "Completed",
  review: "Prior knowledge",
  "in-progress": "In progress",
  "not-started": "Not started",
  blocked: "Prerequisite needed",
};
function statusOf(plan, s) {
  return s.status === "not-started" && !isEligible(plan, s)
    ? "blocked"
    : s.status;
}
function Status({ value }) {
  return (
    <span
      className={
        "inline-flex items-center gap-1 rounded-full text-[11px] px-2.5 py-1 whitespace-nowrap " +
        (value === "completed"
          ? "bg-sage text-brand font-bold"
          : value === "in-progress"
            ? "bg-[#f4ecd8] text-[#775717]"
            : value === "review"
              ? "bg-[#e7e9f5] text-[#4e527c]"
              : "bg-canvas text-muted")
      }
    >
      {value === "completed" ? (
        <CheckCircle2 size={13} />
      ) : value === "blocked" ? (
        <Lock size={13} />
      ) : null}
      {names[value] || value}
    </span>
  );
}
function Metric({ icon: Icon, label, value, suffix = "" }) {
  return (
    <div className={panel}>
      <div className="flex justify-between items-center gap-2">
        <p className="text-xs text-muted">{label}</p>
        <Icon size={19} strokeWidth={1.6} className="text-brand" />
      </div>
      <p className="text-3xl font-bold mt-3 text-brand">
        <Counter value={value} suffix={suffix} />
      </p>
    </div>
  );
}
function StepRow({ plan, role, step }) {
  const m = role.modules.find((m) => m.id === step.id);
  if (!m) return null;
  return (
    <Link
      to={"/app/roadmap/module/" + step.id}
      className="group flex items-center justify-between gap-3 p-4 bg-white border border-line rounded-xl hover:border-brand/40 transition-colors"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={
            "shrink-0 w-9 h-9 rounded-full grid place-items-center font-bold text-sm " +
            (step.status === "completed"
              ? "bg-brand text-white"
              : "bg-sage text-brand")
          }
        >
          {step.status === "completed" ? (
            <Check size={17} />
          ) : (
            plan.steps.indexOf(step) + 1
          )}
        </span>
        <div className="min-w-0">
          <p className="font-bold text-sm truncate">{m.name}</p>
          <p className="text-xs text-muted mt-1">
            {step.effort} hours{" "}
            {step.week > 0 ? "· Starts week " + step.week : ""}
          </p>
        </div>
      </div>
      <div className="flex gap-2 items-center">
        <Status value={statusOf(plan, step)} />
        <ChevronRight className="text-brand hidden sm:block" size={18} />
      </div>
    </Link>
  );
}
export function Dashboard() {
  const { state, plan, role, progress } = usePlan();
  if (!plan || !role)
    return (
      <>
        <Heading
          title={"Hello, " + (state.profile?.name || "learner").split(" ")[0]}
        >
          Let's choose the direction that works for you.
        </Heading>
        <NoPlan />
      </>
    );
  const next = plan.steps.find(
      (s) => !["review", "completed"].includes(s.status) && isEligible(plan, s),
    ),
    module = role.modules.find((m) => m.id === next?.id),
    Icon = iconFor(role),
    currentProjects = role.projects.filter(
      (p) => state.projects[role.id + ":" + p.id]?.status === "completed",
    ).length;
  return (
    <>
      <Heading
        title={
          "Hello, " + (state.profile?.name || "learner").split(" ")[0] + "!"
        }
        action={
          <Btn to={"/onboarding?role=" + role.id} variant="secondary">
            Edit roadmap
          </Btn>
        }
      >
        One skill at a time. Here's where you are on your journey.
      </Heading>
      <Reveal>
        <div className="relative overflow-hidden rounded-[24px] bg-brand-dark text-white p-6 sm:p-9 flex flex-wrap gap-6 justify-between items-center mb-6">
          <div className="relative z-10 max-w-lg">
            <span className="flex items-center gap-2 text-xs text-[#c1e8d8] mb-4">
              <Icon size={19} /> Active roadmap
            </span>
            <h2 className="font-bold text-2xl sm:text-3xl tracking-tight">
              {role.name}
            </h2>
            <p className="text-white/75 text-sm mt-3 leading-relaxed">
              {role.outcome}
            </p>
            <Btn to="/app/roadmap" variant="secondary" className="mt-6">
              Open my roadmap <ArrowRight size={17} />
            </Btn>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/20 p-5 w-full sm:w-[190px]">
            <span className="text-xs text-white/75">Learning progress</span>
            <div className="font-bold text-4xl mt-2">
              <Counter value={progress.percent} suffix="%" />
            </div>
            <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: progress.percent + "%" }}
                transition={{ duration: 0.8 }}
                className="bg-mint h-full rounded-full"
              />
            </div>
            <p className="text-white/70 text-xs mt-3">
              {progress.completed} of {progress.total} required modules
            </p>
          </div>
        </div>
      </Reveal>
      <Stagger className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
        {[
          [CheckCircle2, "Required modules complete", progress.completed, ""],
          [Clock, "Hours remaining", progress.remaining, ""],
          [CalendarDays, "Estimated weeks left", progress.weeks, ""],
          [FolderKanban, "Completed projects", currentProjects, ""],
        ].map(([icon, label, value, suffix]) => (
          <StaggerItem key={label}>
            <Metric icon={icon} label={label} value={value} suffix={suffix} />
          </StaggerItem>
        ))}
      </Stagger>
      <div className="grid xl:grid-cols-[1fr_1fr] gap-5">
        <section className={panel}>
          <Heading title="Keep moving" />
          {module ? (
            <>
              <p className="text-xs text-brand font-bold mb-2">
                Ready to learn · {module.hours} hours
              </p>
              <h3 className="font-bold text-xl">{module.name}</h3>
              <p className="text-sm text-muted mt-3 leading-relaxed">
                {module.objective}
              </p>
              <Btn className="mt-5" to={"/app/roadmap/module/" + module.id}>
                Continue learning
                <ArrowRight size={16} />
              </Btn>
            </>
          ) : (
            <>
              <p className="font-bold">All required modules are complete.</p>
              <p className="text-muted text-sm mt-2">
                Review your knowledge and complete the practical portfolio work.
              </p>
              <Btn to="/app/projects" className="mt-5">
                View projects
              </Btn>
            </>
          )}
        </section>
        <section className={panel}>
          <Heading
            title="Next milestones"
            action={
              <Link to="/app/roadmap" className="text-brand font-bold text-xs">
                Full roadmap
              </Link>
            }
          />
          <div className="space-y-2">
            {plan.steps
              .filter((s) => !["review", "completed"].includes(s.status))
              .slice(0, 4)
              .map((s) => (
                <StepRow key={s.id} plan={plan} role={role} step={s} />
              ))}
            {progress.remaining === 0 && (
              <p className="text-sm text-muted">
                No required modules remaining.
              </p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
function RoadmapMap({ plan, role }) {
  const navigate = useNavigate();
  const nodes = useMemo(
    () =>
      plan.steps.map((s, i) => {
        const m = role.modules.find((m) => m.id === s.id),
          col = Math.floor(i / 2) % 2 === 0 ? i % 2 : 1 - (i % 2);
        return {
          id: s.id,
          position: { x: col * 315, y: Math.floor(i / 2) * 118 },
          data: {
            label: (
              <div className="p-2 text-left">
                <p className="text-[11px] text-muted mb-1">
                  Step {i + 1} · {s.effort}h
                </p>
                <p className="font-bold text-sm">{m?.name || s.id}</p>
                <div className="mt-2">
                  <Status value={statusOf(plan, s)} />
                </div>
              </div>
            ),
          },
          sourcePosition:
            i % 2 === 0
              ? col === 0
                ? Position.Right
                : Position.Left
              : Position.Bottom,
          targetPosition:
            i % 2 === 0
              ? Position.Top
              : col === 0
                ? Position.Right
                : Position.Left,
          draggable: false,
          style: {
            width: 260,
            background: s.status === "completed" ? "#e7f3ed" : "white",
            border:
              s.status === "completed"
                ? "1px solid #70cba8"
                : "1px solid #dbe6df",
            borderRadius: 12,
            boxShadow: "0 3px 8px rgba(24,58,49,.05)",
          },
        };
      }),
    [plan, role],
  );
  const edges = useMemo(
    () =>
      plan.steps.flatMap((s) =>
        s.prerequisites.map((p) => ({
          id: p + "-" + s.id,
          source: p,
          target: s.id,
          type: "smoothstep",
          animated: s.status === "in-progress",
          style: { stroke: "#7ebba7", strokeWidth: 2 },
        })),
      ),
    [plan],
  );
  return (
    <div className="rounded-2xl border border-line h-[440px] sm:h-[540px] overflow-hidden bg-[#f6faf7]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodesConnectable={false}
        fitView
        fitViewOptions={{ padding: 0.2, maxZoom: 1 }}
        minZoom={0.2}
        maxZoom={1.8}
        onNodeClick={(_, node) => navigate("/app/roadmap/module/" + node.id)}
      >
        <Background color="#d0e0d7" gap={22} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
export function Roadmap() {
  const { plan, role, progress } = usePlan(),
    [view, setView] = useState("list"),
    [filter, setFilter] = useState("all");
  if (!plan || !role) return <NoPlan />;
  const list = plan.steps.filter(
    (s) =>
      filter === "all" ||
      (filter === "remaining"
        ? !["completed", "review"].includes(s.status)
        : s.status === filter),
  );
  return (
    <>
      <Heading
        title="My roadmap"
        action={
          <Btn to={"/onboarding?role=" + role.id} variant="secondary">
            Adjust schedule
          </Btn>
        }
      >
        {role.name} · {plan.hours} study hours per week
      </Heading>
      <div
        className={
          panel + " mb-6 flex flex-wrap justify-between items-center gap-4"
        }
      >
        <div className="flex-1 min-w-[180px]">
          <div className="flex justify-between items-center gap-2 mb-3">
            <p className="font-bold">
              {progress.completed} of {progress.total} required modules
            </p>
            <span className="text-brand font-bold text-xl">
              {progress.percent}%
            </span>
          </div>
          <ProgressBar value={progress.percent} />
        </div>
        <p className="text-sm text-muted">
          {progress.remaining} estimated hours left
        </p>
      </div>
      <div className="flex justify-between gap-3 flex-wrap mb-5">
        <div className="flex border border-line rounded-lg p-1 bg-white">
          {[
            ["list", Layers, "List"],
            ["map", Route, "Interactive map"],
          ].map(([v, Icon, t]) => (
            <button
              key={v}
              onClick={() => setView(v)}
              aria-pressed={v === view}
              className={
                "flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-md " +
                (view === v
                  ? "bg-brand text-white"
                  : "text-muted hover:bg-canvas")
              }
            >
              <Icon size={17} />
              {t}
            </button>
          ))}
        </div>
        {view === "list" && (
          <select
            className={field + " sm:w-48"}
            value={filter}
            aria-label="Filter learning modules"
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All modules</option>
            <option value="remaining">Remaining</option>
            <option value="completed">Completed</option>
            <option value="review">Prior knowledge</option>
          </select>
        )}
      </div>
      {view === "map" ? (
        <>
          <RoadmapMap plan={plan} role={role} />
          <p className="text-xs text-muted mt-3">
            Select a node to open a module. Drag the canvas and use zoom
            controls to explore.
          </p>
        </>
      ) : (
        <div className="space-y-3">
          {list.map((s) => (
            <StepRow key={s.id} plan={plan} role={role} step={s} />
          ))}
          {!list.length && (
            <Empty
              title="No modules match this filter"
              action="View roadmap"
              to="/app/roadmap"
            />
          )}
        </div>
      )}
    </>
  );
}
export function ModuleDetail() {
  const { moduleId } = useParams(),
    { plan, role, status, state } = usePlan();
  const navigate = useNavigate();
  const [opening, setOpening] = useState(false);
  if (!plan || !role) return <NoPlan />;
  const m = role.modules.find((m) => m.id === moduleId),
    s = plan.steps.find((s) => s.id === moduleId);
  if (!m || !s)
    return (
      <Empty
        title="Module not found"
        to="/app/roadmap"
        action="Return to roadmap"
      />
    );
  const eligible = isEligible(plan, s);
  const next = plan.steps[plan.steps.indexOf(s) + 1];
  const openLearning = async () => {
    if (!eligible || opening) return;
    if (["completed", "review", "in-progress"].includes(s.status)) {
      navigate("/app/learn/" + m.id);
      return;
    }
    setOpening(true);
    try {
      if (await status(s.id, "in-progress")) navigate("/app/learn/" + m.id);
    } finally {
      setOpening(false);
    }
  };
  return (
    <>
      <Link
        to="/app/roadmap"
        className="inline-flex gap-2 items-center text-xs text-brand font-bold mb-5"
      >
        <ArrowLeft size={16} /> My roadmap
      </Link>
      <Heading title={m.name} action={<Status value={statusOf(plan, s)} />}>
        {role.name} · {m.hours} estimated hours
      </Heading>
      <div className="grid xl:grid-cols-[minmax(0,1.55fr)_minmax(0,.85fr)] gap-5">
        <div className="space-y-5">
          <section className={panel}>
            <h2 className="font-bold text-lg mb-3">Learning goal</h2>
            <p className="text-sm text-muted leading-relaxed">{m.objective}</p>
          </section>
          <section className={panel}>
            <h2 className="font-bold text-lg mb-4">Learning material</h2>
            <p className="text-sm leading-relaxed text-muted mb-4">
              Study in Skillvaya with ordered topics, practical tasks and
              official references.
            </p>
            <Btn
              disabled={!eligible || opening}
              onClick={openLearning}
              className="mb-5"
            >
              {opening
                ? "Opening…"
                : s.status === "in-progress"
                  ? "Continue learning"
                  : "Open learning workspace"}{" "}
              <ArrowRight size={16} />
            </Btn>
            <ResourceCard role={role} moduleId={m.id} />
          </section>
          <section className={panel}>
            <h2 className="font-bold text-lg mb-4">Hands-on exercise</h2>
            <p className="text-sm text-muted leading-relaxed">{m.exercise}</p>
          </section>
          <section className={panel}>
            <h2 className="font-bold text-lg mb-3">Practice &amp; assessments</h2>
            <p className="text-sm text-muted mb-4">
              Complete topic exercises, take a module-wide test and try the career final when you are ready.
            </p>
            {state.practice[role.id + ":" + m.id] !== undefined && (
              <p className="text-xs text-brand mb-3">
                Your last answer:{" "}
                {state.practice[role.id + ":" + m.id]
                  ? "Correct"
                  : "Needs review"}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <Btn disabled={!eligible || opening} onClick={openLearning} variant="secondary">
                Start practice <ArrowRight size={16} />
              </Btn>
              <Btn disabled={!eligible} onClick={() => navigate("/app/learn/" + m.id + "?view=module")} variant="secondary">
                Module test
              </Btn>
              <Btn disabled={!eligible} onClick={() => navigate("/app/learn/" + m.id + "?view=final")} variant="secondary">
                Career final
              </Btn>
            </div>
            <Link className="mt-3 inline-block text-xs text-muted underline" to={"/app/assessments/" + m.id}>Original roadmap knowledge check</Link>
          </section>
        </div>
        <aside>
          <div className={panel + " xl:sticky xl:top-24"}>
            <h2 className="font-bold text-lg mb-4">Module progress</h2>
            <Status value={statusOf(plan, s)} />
            {!eligible && (
              <div className="flex gap-2 rounded-xl bg-[#fff6e9] text-[#795a25] p-3 text-xs mt-4">
                <Lock size={16} className="shrink-0" /> Complete or review the
                earlier prerequisites to start this module.
              </div>
            )}
            <div className="grid gap-3 mt-5">
              {s.status === "completed" || s.status === "review" ? (
                <>
                  <Btn disabled={!eligible || opening} onClick={openLearning}>
                    Review lesson
                  </Btn>
                  <Btn
                    variant="secondary"
                    onClick={() => status(s.id, "not-started")}
                  >
                    {s.status === "review"
                      ? "Add to required learning"
                      : "Reopen module"}
                  </Btn>
                </>
              ) : (
                <>
                  <Btn disabled={!eligible || opening} onClick={openLearning}>
                    {opening
                      ? "Opening…"
                      : s.status === "in-progress"
                        ? "Continue learning"
                        : "Start learning"}
                  </Btn>
                  <Btn
                    disabled={!eligible}
                    variant="secondary"
                    onClick={() => status(s.id, "completed")}
                  >
                    <Check size={17} />
                    Mark as completed
                  </Btn>
                </>
              )}
            </div>
            {next && (
              <Link
                to={"/app/roadmap/module/" + next.id}
                className="flex justify-between mt-5 pt-4 border-t border-line text-sm font-bold text-brand"
              >
                Next module
                <ChevronRight size={17} />
              </Link>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
export function Assessment() {
  const { moduleId } = useParams(),
    { plan, role, submitPractice, saveCheck, state, notify } = usePlan();
  const [choice, setChoice] = useState(null),
    [result, setResult] = useState(null),
    [busy, setBusy] = useState(false),
    [answers, setAnswers] = useState([false, false, false]);
  useEffect(() => {
    setChoice(null);
    setResult(null);
    setAnswers([false, false, false]);
  }, [moduleId]);
  if (!plan || !role) return <NoPlan />;
  const m = role.modules.find((m) => m.id === moduleId);
  if (!m)
    return (
      <Empty title="Module not found" to="/app/roadmap" action="My roadmap" />
    );
  const key = role.id + ":" + m.id,
    quiz = quizzes[key];
  const grade = async () => {
    setBusy(true);
    try {
      setResult(await submitPractice(key, choice));
    } catch (e) {
      notify(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Link
        to={"/app/roadmap/module/" + moduleId}
        className="text-xs font-bold text-brand inline-flex gap-2 mb-5"
      >
        <ArrowLeft size={16} />
        Module details
      </Link>
      <Heading
        title={m.name + " — practice"}
        action={
          <Btn to={"/app/learn/" + moduleId} variant="secondary">
            Study lesson <BookOpen size={16} />
          </Btn>
        }
      >
        A learning checkpoint, not a formal examination or certification. Review
        the lesson for worked examples and topic-by-topic practice.
      </Heading>
      <div className="max-w-3xl space-y-5">
        {quiz && (
          <section className={panel}>
            <p className="text-xs text-brand font-bold mb-2">
              Practice question
            </p>
            <h2 className="font-bold text-lg leading-relaxed">{quiz.q}</h2>
            <div className="space-y-3 mt-5">
              {quiz.options.map((opt, i) => (
                <label
                  key={i}
                  className={
                    "flex gap-3 items-start p-4 rounded-xl border text-sm cursor-pointer " +
                    (choice === i
                      ? "border-brand bg-sage"
                      : "border-line hover:bg-canvas")
                  }
                >
                  <input
                    type="radio"
                    name="answer"
                    checked={choice === i}
                    onChange={() => {
                      setChoice(i);
                      setResult(null);
                    }}
                    className="accent-brand mt-0.5"
                  />
                  {opt}
                </label>
              ))}
            </div>
            <Btn
              disabled={choice === null || busy || result !== null}
              className="mt-5"
              onClick={grade}
            >
              {busy ? "Checking…" : "Check answer"}
            </Btn>
            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={
                    "mt-5 p-4 rounded-xl " +
                    (result.correct
                      ? "bg-sage text-brand"
                      : "bg-[#fff4e7] text-[#795a25]")
                  }
                >
                  <p className="font-bold">
                    {result.correct ? "Correct!" : "Not quite — keep learning."}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed">
                    {result.explanation}
                  </p>
                  <button
                    className="mt-3 text-xs font-bold underline"
                    onClick={() => {
                      setChoice(null);
                      setResult(null);
                    }}
                  >
                    Try again
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        )}
        <section className={panel}>
          <h2 className="font-bold text-lg">Reflect on your learning</h2>
          <p className="text-sm text-muted mt-2">
            Check the statements you can confidently demonstrate.
          </p>
          <div className="space-y-3 mt-5">
            {[
              "I can explain this topic in my own words.",
              "I can complete the practical exercise without copying a solution.",
              "I can recognize and troubleshoot a common issue.",
            ].map((t, i) => (
              <label
                key={i}
                className="flex items-start gap-3 p-4 rounded-lg border border-line text-sm cursor-pointer"
              >
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-brand shrink-0"
                  checked={answers[i]}
                  onChange={() =>
                    setAnswers((a) => a.map((v, j) => (i === j ? !v : v)))
                  }
                />
                {t}
              </label>
            ))}
          </div>
          <Btn
            className="mt-5"
            variant="secondary"
            onClick={() => saveCheck(key, answers.filter(Boolean).length)}
          >
            Save self-reflection
          </Btn>
          {state.checks[key] !== undefined && (
            <p className="text-xs text-brand mt-3">
              Last reflection: {state.checks[key]} of 3 abilities
            </p>
          )}
        </section>
      </div>
    </>
  );
}
function ProjectCard({ role, project }) {
  const { state, saveProject } = useApp(),
    id = role.id + ":" + project.id,
    data = state.projects[id] || { status: "not-started", url: "" };
  const [url, setUrl] = useState(data.url),
    [status, setStatus] = useState(data.status);
  return (
    <section className={panel + " flex flex-col"}>
      <div className="flex justify-between items-start gap-3">
        <div>
          <p className="text-xs text-brand font-bold">{project.difficulty}</p>
          <h2 className="mt-2 font-bold text-xl">{project.name}</h2>
        </div>
        <Target size={23} className="text-brand shrink-0" />
      </div>
      <p className="text-muted text-sm leading-relaxed mt-3">
        {project.description}
      </p>
      <ul className="mt-5 space-y-3">
        {project.criteria.map((c) => (
          <li key={c} className="flex gap-2 text-sm text-muted">
            <CheckCircle2 size={17} className="text-brand shrink-0" />
            {c}
          </li>
        ))}
      </ul>
      <form
        className="mt-auto pt-6 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          saveProject(id, { status, url });
        }}
      >
        <label className="block text-xs font-bold">
          Project status
          <select
            className={field + " mt-2"}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="not-started">Not started</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>
        <label className="block text-xs font-bold">
          Portfolio or project URL (optional)
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            type="url"
            className={field + " mt-2"}
            placeholder="https://github.com/…"
          />
        </label>
        <Btn type="submit" className="w-full">
          Save project progress
        </Btn>
      </form>
    </section>
  );
}
export function Projects() {
  const { role } = usePlan();
  if (!role) return <NoPlan />;
  return (
    <>
      <Heading title="Practice with real projects">
        Build original evidence of your learning. These are project briefs, not
        completed sample work.
      </Heading>
      <div className="grid xl:grid-cols-2 gap-5">
        {role.projects.map((p) => (
          <ProjectCard key={p.id} role={role} project={p} />
        ))}
      </div>
    </>
  );
}
export function Progress() {
  const { state, plan, role, progress } = usePlan();
  if (!plan || !role) return <NoPlan />;
  const reflections = Object.entries(state.checks).filter(([key]) =>
      key.startsWith(role.id + ":"),
    ),
    practice = Object.entries(state.practice).filter(([key]) =>
      key.startsWith(role.id + ":"),
    );
  return (
    <>
      <Heading title="Your learning progress">
        See what you have actually completed, and what remains.
      </Heading>
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <Metric
          icon={CheckCircle2}
          label="Completed required modules"
          value={progress.completed}
        />
        <Metric
          icon={Activity}
          label="Roadmap completion"
          value={progress.percent}
          suffix="%"
        />
        <Metric
          icon={Clock}
          label="Estimated hours remaining"
          value={progress.remaining}
        />
      </div>
      <div className={panel}>
        <Heading title="Skill milestones" />
        <div className="space-y-5">
          {plan.steps.map((s) => (
            <div key={s.id}>
              <div className="flex justify-between gap-3 items-center mb-2">
                <p className="text-sm font-bold">
                  {role.modules.find((m) => m.id === s.id)?.name || s.id}
                </p>
                <Status value={statusOf(plan, s)} />
              </div>
              <ProgressBar
                value={
                  s.status === "completed" || s.status === "review"
                    ? 100
                    : s.status === "in-progress"
                      ? 30
                      : 0
                }
              />
            </div>
          ))}
        </div>
        <p className="text-xs text-muted mt-5">
          Review topics are prior-knowledge markers, not verified completions.
          In-progress bars indicate status, not measured mastery.
        </p>
      </div>
      <div className="grid xl:grid-cols-2 gap-5 mt-6">
        <div className={panel}>
          <h2 className="font-bold mb-3">Practice & reflection</h2>
          <p className="text-sm text-muted">
            {practice.filter(([, v]) => v === 1).length} of {practice.length}{" "}
            last practice answers correct.
          </p>
          <div className="mt-4 space-y-3">
            {reflections.map(([k, v]) => (
              <div
                key={k}
                className="flex text-sm justify-between gap-3 border-t border-line pt-3"
              >
                <span>
                  {role.modules.find((m) => role.id + ":" + m.id === k)?.name}
                </span>
                <span className="text-brand font-bold">{v}/3</span>
              </div>
            ))}
            {!reflections.length && (
              <p className="text-sm text-muted">No reflections recorded yet.</p>
            )}
          </div>
        </div>
        <div className={panel}>
          <h2 className="font-bold mb-3">Project milestones</h2>
          {role.projects.map((p) => (
            <div
              className="flex justify-between gap-3 py-3 border-b border-line text-sm"
              key={p.id}
            >
              <span>{p.name}</span>
              <Status
                value={
                  state.projects[role.id + ":" + p.id]?.status || "not-started"
                }
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
export function Settings() {
  const { state, updateProfile, exportData, reset, live } = useApp(),
    [name, setName] = useState(state.profile?.name || "Learner"),
    [hours, setHours] = useState(state.plan?.hours || 8),
    [confirm, setConfirm] = useState(false);
  return (
    <>
      <Heading title="Your settings">
        Manage learning preferences and your account data.
      </Heading>
      <div className="grid xl:grid-cols-2 gap-5">
        <section className={panel}>
          <h2 className="font-bold text-lg mb-4">
            Profile and study preferences
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile(name, hours);
            }}
            className="space-y-4"
          >
            <label className="block text-sm font-bold">
              Display name
              <input
                className={field + " mt-2"}
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            {state.profile?.email && (
              <p className="text-xs text-muted">Email: {state.profile.email}</p>
            )}
            <label className="block text-sm font-bold">
              Weekly learning hours
              <input
                type="number"
                min="2"
                max="40"
                required
                className={field + " mt-2"}
                value={hours}
                onChange={(e) => setHours(+e.target.value)}
              />
            </label>
            <p className="text-xs text-muted">
              Adjusting hours recalculates the schedule without removing
              completed modules.
            </p>
            <Btn type="submit">Save preferences</Btn>
          </form>
        </section>
        <section className={panel}>
          <h2 className="font-bold text-lg mb-3">Data and privacy</h2>
          <p className="text-sm text-muted mb-4">
            {live
              ? "Export your account learning records."
              : "Export your local demo records."}
          </p>
          <Btn variant="secondary" onClick={exportData}>
            <Download size={17} />
            Export my progress
          </Btn>
          <div className="mt-6 pt-6 border-t border-line">
            <h3 className="font-bold">
              {live ? "Delete my account" : "Clear demo data"}
            </h3>
            <p className="text-xs text-muted mt-2 mb-4">
              This removes your learning data and cannot be undone.
            </p>
            {confirm ? (
              <div className="space-y-3">
                <p className="text-sm text-red-700">
                  Confirm permanent deletion?
                </p>
                <div className="flex gap-2">
                  <button
                    className="rounded-lg py-3 px-4 bg-red-700 text-white font-bold text-xs"
                    onClick={() => {
                      reset();
                      setConfirm(false);
                    }}
                  >
                    Delete permanently
                  </button>
                  <Btn variant="secondary" onClick={() => setConfirm(false)}>
                    Cancel
                  </Btn>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setConfirm(true)}
                className="inline-flex items-center gap-2 text-sm text-red-700 border border-red-200 px-4 py-3 rounded-lg hover:bg-red-50"
              >
                <Trash2 size={17} />
                Delete {live ? "account" : "data"}
              </button>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
