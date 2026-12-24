import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ROLES } from "../catalog";
import practice from "../data/practice.json";
const example = ROLES[0];
const question = practice["frontend:web"];
const previews = [
  {
    label: "Career explorer",
    heading: "Find the work you want to grow into.",
    items: ROLES.slice(0, 3).map((role) => role.name),
  },
  {
    label: "Starting skills",
    heading: "Build your roadmap",
    items: example.modules.slice(0, 3).map((module) => module.name),
  },
  {
    label: "Roadmap",
    heading: example.name,
    items: example.modules
      .slice(0, 3)
      .map((module) => `${module.name} · ${module.hours} hrs`),
  },
  {
    label: "Practice",
    heading: example.modules[0].name,
    items: [example.modules[0].exercise],
  },
  { label: "Check", heading: question.q, items: question.options },
  {
    label: "Project idea",
    heading: example.projects[0].name,
    items: [
      example.projects[0].description,
      ...example.projects[0].criteria.slice(0, 2),
    ],
  },
];
export default function HowItWorksPreview({ steps }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const preview = previews[index] || previews[0];
  return (
    <div className="overflow-hidden rounded-3xl bg-[#163e36] text-[#f7f5ec]">
      <div className="flex flex-col gap-6 p-7 sm:p-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c8d9b7]">
            A closer look
          </p>
          <h3 className="mt-3 max-w-lg font-serif text-3xl sm:text-4xl">
            See the journey, one step at a time.
          </h3>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#d2e0d6]">
            Take a quick look at what you can do along the way.
          </p>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="skillvaya-walkthrough"
          onClick={() => {
            if (!open) setIndex(0);
            setOpen(!open);
          }}
          className="shrink-0 rounded-full bg-[#f1dfb8] px-6 py-3 font-bold text-[#163e36] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          {open ? "Close preview" : "Open step-by-step preview"}{" "}
          <span aria-hidden="true">{open ? "×" : "→"}</span>
        </button>
      </div>
      {open && (
        <div
          id="skillvaya-walkthrough"
          className="grid gap-8 border-t border-white/20 p-7 sm:p-10 md:grid-cols-2 md:items-center"
        >
          <div>
            <div aria-live="polite">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c8d9b7]">
                Step {index + 1} of {steps.length}
              </p>
              <h4 className="mt-3 text-2xl font-bold">{steps[index].title}</h4>
              <p className="mt-3 max-w-md leading-relaxed text-[#d2e0d6]">
                {steps[index].description}
              </p>
            </div>
            <div
              className="mt-7 h-1 max-w-xs overflow-hidden rounded-full bg-white/20"
              aria-hidden="true"
            >
              <div
                className="h-full bg-[#e8c98e] transition-all motion-reduce:transition-none"
                style={{ width: `${((index + 1) / steps.length) * 100}%` }}
              />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => setIndex(index - 1)}
                className="rounded-full border border-white/40 px-5 py-2 font-semibold hover:bg-white/10 disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                ← Previous
              </button>
              <button
                type="button"
                disabled={index === steps.length - 1}
                onClick={() => setIndex(index + 1)}
                className="rounded-full bg-white px-5 py-2 font-semibold text-[#163e36] hover:bg-[#f1dfb8] disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Next →
              </button>
            </div>
          </div>
          <div className="p-3 sm:p-6" style={{ perspective: 1000 }}>
            <motion.div
              key={index}
              initial={
                reduced
                  ? false
                  : { opacity: 0, rotateY: -18, rotateX: 7, y: 24 }
              }
              animate={
                reduced
                  ? { opacity: 1 }
                  : { opacity: 1, rotateY: -4, rotateX: 2, y: 0 }
              }
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="overflow-hidden rounded-2xl bg-[#f7f5ec] text-[#173e38] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#d4ddd5] px-5 py-3 text-xs font-bold uppercase tracking-wider">
                <span>Skillvaya / {preview.label}</span>
                <span className="text-[#788e80]">Preview</span>
              </div>
              <div className="p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#9a613f]">
                  Example from Skillvaya
                </p>
<p className={index === 4 ? "mt-2 text-base font-bold leading-snug" : "mt-2 font-serif text-2xl"}>{preview.heading}</p><div className={index === 0 ? "mt-5 grid grid-cols-2 gap-2" : "mt-5 grid gap-2"}>{preview.items.map((item, i) => (<div key={item} className={index === 0 ? "rounded-xl border border-[#d4ddd5] bg-white p-4" + (i === 2 ? " col-span-2" : "") : "flex items-start gap-3 rounded-xl border border-[#d4ddd5] bg-white px-4 py-3"}><span className={index === 0 ? "mb-2 block text-[10px] font-bold uppercase tracking-wider text-[#6b8876]" : "grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#dce8d8] text-xs font-bold"}>{index === 0 ? "Career path" : index === 1 || index === 4 ? "○" : index === 3 ? "↗" : index === 5 ? (i === 0 ? "✦" : "✓") : i + 1}</span><span className="text-sm font-semibold leading-snug">{item}</span></div>))}</div>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
}
