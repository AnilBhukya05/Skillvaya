import { useEffect, useState } from "react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ArrowRight,
  ChevronDown,
  Download,
  CheckCircle2,
  Layers,
} from "lucide-react";

import { roleById } from "../catalog";
import { Btn, field } from "./Shared";

const profiles = {
  Development: [
    "Implementation approach",
    "Code or technical solution",
    "Paste your implementation, commands, or a code snippet. Run executable code in your own development environment.",
  ],

  Data: [
    "Dataset and method",
    "Analysis or calculated result",
    "Record sample data, transformations, queries, results and what they mean.",
  ],

  Design: [
    "User problem and approach",
    "Design or research artifact",
    "Write your research plan, design rationale, findings, or prototype notes.",
  ],

  "Cloud & Infrastructure": [
    "Environment and assumptions",
    "Configuration or runbook",
    "Record your configuration, commands, observations and recovery steps in a safe test environment.",
  ],

  Security: [
    "Scope and authorization",
    "Defensive analysis",
    "Document findings and protective changes in an authorized lab only.",
  ],

  "Quality & Product": [
    "Problem and approach",
    "Work sample",
    "Write your test plan, requirements, product decisions, support steps or documentation.",
  ],
};

const empty = {
  approach: "",
  artifact: "",
  prompts: ["", "", "", "", ""],
  expected: "",
  observed: "",
  revision: "",
  mode: "text",
};

function loadDraft(key) {
  try {
    const saved = JSON.parse(
      localStorage.getItem(key) || "null"
    );

    if (!saved || typeof saved !== "object") {
      return { ...empty };
    }

    const next = { ...empty };

    for (const name of [
      "approach",
      "artifact",
      "expected",
      "observed",
      "revision",
    ]) {
      if (typeof saved[name] === "string") {
        next[name] = saved[name].slice(0, 12000);
      }
    }

    if (Array.isArray(saved.prompts)) {
      next.prompts = empty.prompts.map((_, i) =>
        typeof saved.prompts[i] === "string"
          ? saved.prompts[i].slice(0, 500)
          : ""
      );
    }

    if (
      ["text", "number", "json"].includes(saved.mode)
    ) {
      next.mode = saved.mode;
    }

    return next;

  } catch {
    return { ...empty };
  }
}

/* JSON COMPARISON ENGINE */

function equalJson(a, b) {
  if (a === b) return true;

  if (
    a === null ||
    b === null ||
    typeof a !== "object" ||
    typeof b !== "object"
  ) {
    return false;
  }

  if (Array.isArray(a) !== Array.isArray(b)) {
    return false;
  }

  const keys = Object.keys(a);

  return (
    keys.length === Object.keys(b).length &&
    keys.every(
      (k) =>
        Object.hasOwn(b, k) &&
        equalJson(a[k], b[k])
    )
  );
}

export function compareResult(
  expected,
  observed,
  mode
) {
  if (!expected.trim() || !observed.trim()) {
    return {
      kind: "notice",
      text: "Enter both the expected and observed result.",
    };
  }

  let matches;

  try {
    if (mode === "number") {
      const a = Number(expected);
      const b = Number(observed);

      if (
        !Number.isFinite(a) ||
        !Number.isFinite(b)
      ) {
        throw Error("Enter valid numbers.");
      }

      matches = a === b;

    } else if (mode === "json") {

      matches = equalJson(
        JSON.parse(expected),
        JSON.parse(observed)
      );

    } else {

      matches =
        expected.trim() === observed.trim();

    }

  } catch {
    return {
      kind: "notice",
      text:
        mode === "json"
          ? "Both values must be valid JSON."
          : "Both values must be valid numbers.",
    };
  }

  return matches
    ? {
        kind: "match",
        text: "The recorded output matches your expectation.",
      }
    : {
        kind: "difference",
        text: "The recorded output differs. Investigate and document the correction.",
      };
}

/* SKILL STUDIO */

export default function PracticeProblems({
  problems = [],
  topic,
  roleId,
  storageKey,
}) {
  const reduce = useReducedMotion();

  const role = roleById(roleId);

  const profile =
    profiles[role?.category] ||
    profiles["Quality & Product"];

  const task =
    topic?.task ||
    problems[0]?.description ||
    "";

  const target =
    topic?.check ||
    problems[0]?.expected ||
    "";

  const followup =
    problems[1]?.description ||
    "Try a different input or situation and record what changes.";

  const isInterview =
    /(?:write|draft|prepare|create|design|build).{0,100}(?:interview guide|interview prompts|interview questions|discovery interview)/i.test(
      task
    );

  const key = "sv-work-sample-v1:" + storageKey;

  const [draft, setDraft] = useState(
    () => loadDraft(key)
  );

  const [tab, setTab] = useState("build");

  const [saveState, setSaveState] = useState("");

  const [showCriteria, setShowCriteria] =
    useState(false);

  const [result, setResult] = useState(null);

  /* AUTOMATIC DRAFT SAVING */

  useEffect(() => {
    try {
      localStorage.setItem(
        key,
        JSON.stringify(draft)
      );

      setSaveState("Saved on this device");

    } catch {
      setSaveState(
        "Storage full or unavailable. Download your draft."
      );
    }
  }, [draft, key]);

  function update(name, value) {
    setDraft((previous) => ({
      ...previous,
      [name]: value,
    }));

    setResult(null);
  }

  const prompts = draft.prompts
    .map((p) => p.trim())
    .filter(Boolean);

  const repeated =
    new Set(
      prompts.map((p) => p.toLowerCase())
    ).size < prompts.length;

  const leading = prompts.filter((p) =>
    /\b(don't you think|wouldn't you agree|isn't it obvious|surely you)\b/i.test(
      p
    )
  );

  const artifact = isInterview
    ? prompts
        .map((p, i) => (i + 1) + ". " + p)
        .join("\n")
    : draft.artifact;

  const hasWork = Boolean(artifact.trim());

  const validObservation = Boolean(
    draft.expected.trim() &&
      draft.observed.trim()
  );

  /* EXPORT WORK SAMPLE */

  function download() {
    const report = [
      "# " + (topic?.title || "Skillvaya work sample"),

      "Career: " +
        (role?.name || roleId || "Learning"),

      "Created: " +
        new Date().toISOString().slice(0, 10),

      "Status: Learner-authored work sample (not independently graded)",

      "## Challenge\n" + task,

      "## Acceptance criteria\n" + target,

      "## Approach\n" +
        (draft.approach || "Not recorded"),

      "## Work sample\n" +
        (artifact || "Not recorded"),

      "## Expected result\n" +
        (draft.expected || "Not recorded"),

      "## Observed result\n" +
        (draft.observed || "Not recorded"),

      "## Improvements and limitations\n" +
        (draft.revision || "Not recorded"),

    ].join("\n\n");

    const blob = new Blob([report], {
      type: "text/markdown;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      "skillvaya-" +
      (topic?.id || "work-sample").replace(
        /[^a-z0-9_-]/gi,
        "-"
      ) +
      ".md";

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
  }

  if (!task) return null;

  const tabs = [
    ["build", "Build"],
    ["verify", "Verify"],
    ["export", "Work sample"],
  ];

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white">

      {/* CHALLENGE HEADER */}

      <div className="p-5 sm:p-6 bg-sage/60">

        <div className="flex flex-wrap gap-2 items-center justify-between">

          <h3 className="text-lg sm:text-xl font-bold text-ink">
            Skill Studio
          </h3>

          <span
            className="text-xs text-muted"
            role="status"
          >
            {saveState}
          </span>

        </div>

        <p className="mt-3 text-sm font-medium leading-7 text-ink">
          {task}
        </p>

        <button
          type="button"
          aria-expanded={showCriteria}

          onClick={() =>
            setShowCriteria((v) => !v)
          }

          className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-brand"
        >

          Acceptance criteria

          <ChevronDown
            size={16}
            className={
              showCriteria
                ? "rotate-180 transition-transform"
                : "transition-transform"
            }
          />

        </button>

        <AnimatePresence initial={false}>

          {showCriteria && (

            <motion.div
              initial={
                reduce
                  ? false
                  : {
                      height: 0,
                      opacity: 0,
                    }
              }

              animate={{
                height: "auto",
                opacity: 1,
              }}

              exit={{
                height: 0,
                opacity: 0,
              }}

              transition={{
                duration: reduce ? 0 : 0.25,
              }}

              className="overflow-hidden"
            >

              <p className="pt-3 text-sm leading-7 text-muted">
                {target}
              </p>

            </motion.div>

          )}

        </AnimatePresence>

      </div>

      {/* NAVIGATION TABS */}

      <div className="flex gap-1 p-2 sm:p-3 border-b border-line bg-canvas">

        {tabs.map(([id, label]) => (

          <button
            key={id}
            type="button"
            aria-pressed={tab === id}

            onClick={() => setTab(id)}

            className={
              "flex-1 min-w-0 rounded-lg px-2 py-3 text-xs sm:text-sm font-bold transition-colors " +
              (
                tab === id
                  ? "bg-brand text-white"
                  : "text-muted hover:bg-sage"
              )
            }
          >

            {label}

          </button>

        ))}

      </div>

      {/* TAB CONTENT */}

      <div className="p-5 sm:p-6">

        <AnimatePresence
          mode="wait"
          initial={false}
        >

          <motion.div
            key={tab}

            initial={
              reduce
                ? false
                : {
                    opacity: 0,
                    y: 5,
                  }
            }

            animate={{
              opacity: 1,
              y: 0,
            }}

            exit={
              reduce
                ? undefined
                : {
                    opacity: 0,
                    y: -5,
                  }
            }

            transition={{
              duration: reduce ? 0 : 0.2,
            }}

            className="space-y-5"
          >

            {/* BUILD WORKSPACE */}

            {tab === "build" && (

              <>

                <label className="block text-sm font-bold text-ink">

                  {isInterview
                    ? "Research goal"
                    : profile[0]}

                  <textarea
                    value={draft.approach}

                    onChange={(e) =>
                      update(
                        "approach",
                        e.target.value
                      )
                    }

                    placeholder={
                      isInterview
                        ? "What do you want to understand from your participants?"
                        : "Describe your approach or assumptions."
                    }

                    maxLength={3000}

                    className={
                      field +
                      " mt-2 min-h-24 resize-y font-normal"
                    }
                  />

                </label>

                {/* INTERVIEW GUIDE BUILDER */}

                {isInterview ? (

                  <div className="space-y-3">

                    <h4 className="text-sm font-bold">
                      Interview guide
                    </h4>

                    <p className="text-xs leading-6 text-muted">
                      Prepare up to five distinct, neutral questions.
                      Avoid suggesting the answer.
                    </p>

                    {draft.prompts.map((prompt, i) => (

                      <label
                        key={i}
                        className="flex gap-3 items-center text-xs font-bold"
                      >

                        <span className="shrink-0 rounded-full bg-sage w-7 h-7 grid place-items-center text-brand">
                          {i + 1}
                        </span>

                        <input
                          value={prompt}
                          maxLength={500}

                          onChange={(e) =>
                            update(
                              "prompts",
                              draft.prompts.map(
                                (p, j) =>
                                  j === i
                                    ? e.target.value
                                    : p
                              )
                            )
                          }

                          placeholder={
                            "Question " + (i + 1)
                          }

                          className={
                            field + " font-normal"
                          }
                        />

                      </label>

                    ))}

                    <p className="text-xs font-medium text-brand">
                      {prompts.length} of 5 question slots filled.
                    </p>

                    {repeated && (

                      <p className="text-xs text-amber-800">
                        Review repeated questions.
                      </p>

                    )}

                    {!!leading.length && (

                      <p className="text-xs text-amber-800">
                        Some wording may suggest the desired
                        answer. Review these questions for neutrality.
                      </p>

                    )}

                    <p className="text-xs text-muted">
                      These are basic wording checks, not an
                      assessment of research quality.
                    </p>

                  </div>

                ) : (

                  /* CAREER-SPECIFIC WORK EDITOR */

                  <label className="block text-sm font-bold">

                    {profile[1]}

                    <span className="block mt-1 mb-2 text-xs font-normal leading-6 text-muted">
                      {profile[2]}
                    </span>

                    <textarea
                      value={draft.artifact}

                      onChange={(e) =>
                        update(
                          "artifact",
                          e.target.value
                        )
                      }

                      maxLength={12000}

                      spellCheck={
                        role?.category !== "Development"
                      }

                      placeholder="Create your work sample here..."

                      className={
                        field +
                        " min-h-48 resize-y font-normal " +
                        (
                          role?.category === "Development"
                            ? "font-mono"
                            : ""
                        )
                      }
                    />

                    <span className="block text-right mt-1 text-xs text-muted font-normal">
                      {draft.artifact.length}/12000
                    </span>

                  </label>

                )}

                <Btn
                  onClick={() => setTab("verify")}
                  disabled={!hasWork}
                >

                  Verify your work
                  <ArrowRight size={16} />

                </Btn>

              </>

            )}

            {/* RESULT VERIFICATION */}

            {tab === "verify" && (

              <>

                <h4 className="font-bold text-ink">
                  Test a different case
                </h4>

                <p className="text-sm leading-7 text-muted">
                  {followup}
                </p>

                <label className="block font-bold text-sm">

                  Comparison mode

                  <select
                    value={draft.mode}

                    onChange={(e) =>
                      update("mode", e.target.value)
                    }

                    className={
                      field + " mt-2 font-normal"
                    }
                  >

                    <option value="text">
                      Exact text
                    </option>

                    <option value="number">
                      Numeric result
                    </option>

                    <option value="json">
                      JSON structure
                    </option>

                  </select>

                </label>

                {[
                  ["expected", "Expected result"],
                  ["observed", "Recorded actual result"],
                ].map(([name, label]) => (

                  <label
                    key={name}
                    className="block font-bold text-sm"
                  >

                    {label}

                    <textarea
                      value={draft[name]}

                      onChange={(e) =>
                        update(name, e.target.value)
                      }

                      maxLength={4000}

                      className={
                        field +
                        " mt-2 min-h-24 resize-y font-normal"
                      }

                      placeholder={
                        name === "expected"
                          ? "What should happen?"
                          : "What actually happened in your test?"
                      }
                    />

                  </label>

                ))}

                <Btn
                  variant="secondary"

                  onClick={() =>
                    setResult(
                      compareResult(
                        draft.expected,
                        draft.observed,
                        draft.mode
                      )
                    )
                  }
                >

                  Compare recorded results

                </Btn>

                {result && (

                  <p
                    role="status"

                    className={
                      "rounded-xl p-4 text-sm leading-6 " +
                      (
                        result.kind === "match"
                          ? "bg-sage text-brand"
                          : "bg-[#fff6e9] text-amber-800"
                      )
                    }
                  >

                    {result.text}

                  </p>

                )}

                <p className="text-xs leading-6 text-muted">
                  This compares your supplied values.
                  It does not run code, inspect a prototype
                  or prove the task is correct. For qualitative
                  observations, use the notes below.
                </p>

                <label className="block font-bold text-sm">

                  Improvements and limitations

                  <textarea
                    value={draft.revision}

                    onChange={(e) =>
                      update(
                        "revision",
                        e.target.value
                      )
                    }

                    maxLength={4000}

                    placeholder="What did you discover? What would you improve? Note if you have not tested the work yet."

                    className={
                      field +
                      " mt-2 min-h-24 resize-y font-normal"
                    }
                  />

                </label>

                <Btn
                  onClick={() => setTab("export")}
                >

                  View work sample
                  <ArrowRight size={16} />

                </Btn>

              </>

            )}

            {/* PORTFOLIO WORK SAMPLE */}

            {tab === "export" && (

              <>

                <div className="flex items-start gap-3">

                  <Layers
                    size={22}
                    className="text-brand mt-1 shrink-0"
                  />

                  <div>

                    <h4 className="font-bold">
                      Your portfolio work sample
                    </h4>

                    <p className="mt-1 text-sm text-muted leading-6">
                      Download your work, observations
                      and improvements as a Markdown file.
                    </p>

                  </div>

                </div>

                <div className="rounded-xl border border-line p-4 space-y-4">

                  {[
                    ["Approach", draft.approach],
                    ["Work sample", artifact],
                    ["Expected result", draft.expected],
                    ["Observed result", draft.observed],
                    ["Improvements", draft.revision],
                  ].map(([label, value]) => (

                    <div key={label}>

                      <p className="text-xs font-bold text-brand">
                        {label}
                      </p>

                      <pre className="mt-1 whitespace-pre-wrap break-words font-sans text-sm leading-6 text-muted">
                        {value || "Not recorded"}
                      </pre>

                    </div>

                  ))}

                </div>

                <p className="text-sm text-muted flex items-center gap-2">

                  {validObservation && (

                    <CheckCircle2
                      size={17}
                      className="text-brand shrink-0"
                    />

                  )}

                  {validObservation
                    ? "Expected and observed results recorded."
                    : "This is a draft. Add test observations when you have them."}

                </p>

                <Btn
                  onClick={download}
                  disabled={!hasWork}
                >

                  <Download size={16} />
                  Download work sample

                </Btn>

                <p className="text-xs text-muted">
                  Your draft is stored in this browser,
                  not submitted for evaluation. Keep sensitive
                  information and credentials out of your work samples.
                </p>

              </>

            )}

          </motion.div>

        </AnimatePresence>

      </div>

    </section>
  );
}