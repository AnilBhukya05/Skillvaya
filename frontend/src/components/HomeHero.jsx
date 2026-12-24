import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
} from "lucide-react";

import { ROLES, roleById, duration, totals } from "../catalog";

import { container, iconFor } from "./Shared";

const ease = [0.21, 0.7, 0.26, 1];
const studyOptions = [5, 8, 12];

export default function HomeHero() {
  const reduce = useReducedMotion();
  const careerId = useId();

  const [selected, setSelected] = useState("frontend");

  const [hours, setHours] = useState(8);

  const [moduleIndex, setModuleIndex] = useState(0);

  const role = roleById(selected) || ROLES[0];

  const Icon = iconFor(role);

  const modules = role.modules.slice(0, 3);

  const activeModule = modules[moduleIndex] || modules[0];

  const weeks = Math.ceil(duration(role) / hours);

  const planUrl =
    "/onboarding?role=" + encodeURIComponent(role.id) + "&hours=" + hours;

  return (
    <section className="relative isolate overflow-hidden border-b border-line bg-[#e9f5ec]">
      <div
        className={
          container +
          " grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,.93fr)_minmax(0,1.07fr)] lg:gap-14 lg:py-[72px]"
        }
      >
        {/* Left content */}

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduce ? 0 : 0.65,
            ease,
          }}
          className="min-w-0"
        >
          {/* <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#b5d9c9] bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#135b50]">
            <span className="h-2 w-2 rounded-full bg-[#45a77d]" /> Your next
            chapter starts here
          </p> */}
          <h1 className="max-w-[660px] text-[clamp(2.2rem,3.6vw,3.6rem)] font-bold leading-[1.05] tracking-[-0.06em] text-ink">
            Learn with purpose.
            <span className="mt-2 block text-brand">Build what’s next.</span>
          </h1>
          <p className="mt-6 max-w-[500px] text-base leading-[1.85] text-muted sm:text-[1.05rem]">
            Know what to learn, in what order, and how to put it into practice.
            Build a learning plan that fits the life you already have.
          </p>

          {/* Study time selector */}

          <div className="mt-8 max-w-[510px] border-y border-[#d9dfd5] py-5">
            <p className="flex items-center gap-2 text-sm font-bold text-ink">
              <Clock3 size={17} className="text-brand" aria-hidden="true" />
              How much time can you study each week?
            </p>

            <div
              className="mt-3 flex flex-wrap gap-2"
              role="group"
              aria-label="Weekly study hours"
            >
              {studyOptions.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={hours === n}
                  onClick={() => setHours(n)}
                  className={
                    "min-h-10 rounded-full border px-4 py-2 text-xs font-bold transition-colors sm:text-sm " +
                    (hours === n
                      ? "border-brand bg-brand text-white"
                      : "border-[#d9dfd5] bg-white/65 text-brand hover:border-brand")
                  }
                >
                  {n} hours
                </button>
              ))}
            </div>

            <p
              aria-live="polite"
              className="mt-3 text-xs leading-relaxed text-muted"
            >
              About{" "}
              <strong className="font-bold text-brand">{weeks} weeks</strong>{" "}
              for {role.name} based on {hours} hours/week. Actual learning time
              varies.
            </p>
          </div>

          {/* Primary buttons */}

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to={planUrl}
              className="group inline-flex min-h-[54px] items-center justify-center gap-3 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(22,91,89,.12)] transition-colors hover:bg-brand-dark sm:px-6"
            >
              Build my roadmap
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              to="/explore"
              className="group inline-flex min-h-[54px] items-center justify-center gap-2 rounded-xl border border-[#d9dfd5] bg-white/75 px-5 py-3 text-sm font-bold text-brand transition-colors hover:border-brand hover:bg-white"
            >
              Explore {totals.roles} careers
              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
            {["Learn at your pace", "Build practical projects"].map((item) => (
              <span key={item} className="inline-flex items-center gap-2">
                <Check size={15} className="text-brand" aria-hidden="true" />

                {item}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Right content */}

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduce ? 0 : 0.75,
            delay: reduce ? 0 : 0.1,
            ease,
          }}
          className="relative min-w-0"
        >
          <div className="relative overflow-hidden rounded-[28px] bg-[#103f3b] px-7 pb-14 pt-7 text-white sm:px-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-20 h-60 w-60 rounded-full border border-white/15"
            >
              <div className="absolute inset-8 rounded-full border border-white/15">
                <div className="absolute inset-8 rounded-full bg-[#c6f378]/20" />
              </div>
            </div>
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#c6f378]">
                Your journey, in focus
              </p>
              <h2 className="mt-4 max-w-[300px] text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                A clearer way <br />
                to get there.
              </h2>
              <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2">
                  <Icon size={17} aria-hidden="true" />
                  {role.name}
                </span>
                <span className="text-white/70">
                  {weeks} weeks · {hours} hours/week
                </span>
              </div>
            </div>
          </div>
          {/* Interactive roadmap preview */}

          <div className="relative z-10 -mt-8 mx-2 sm:mx-6 lg:ml-8 lg:mr-4 rounded-[24px] border border-[#dce5dd] bg-white p-4 shadow-[0_20px_60px_rgba(31,65,50,.13)] sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0 flex-1">
                <label
                  htmlFor={careerId}
                  className="block text-xs font-bold text-muted"
                >
                  Choose a career to preview
                </label>

                <div className="relative mt-2">
                  <select
                    id={careerId}
                    value={selected}
                    onChange={(e) => {
                      setSelected(e.target.value);
                      setModuleIndex(0);
                    }}
                    className="w-full appearance-none rounded-xl border border-line bg-[#f8faf7] py-2.5 pl-3 pr-9 text-sm font-bold text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-mint/40"
                  >
                    {ROLES.map((item) => (
                      <option value={item.id} key={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand"
                  />
                </div>
              </div>

              <div
                className="grid size-11 shrink-0 place-items-center rounded-xl text-brand"
                style={{
                  backgroundColor: role.color,
                }}
              >
                <Icon size={23} aria-hidden="true" strokeWidth={1.8} />
              </div>
            </div>

            <p className="mt-3 text-xs font-medium text-muted">
              {role.modules.length} modules
              <span aria-hidden="true"> · </span>
              {duration(role)} estimated hours
            </p>

            {/* Interactive module selector */}

            <div className="mt-4">
              <p className="mb-2 text-xs font-bold text-ink">
                Explore the first steps
              </p>

              <div
                className="grid grid-cols-1 gap-1.5 sm:grid-cols-3"
                role="group"
                aria-label="Preview learning modules"
              >
                {modules.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={moduleIndex === i}
                    onClick={() => setModuleIndex(i)}
                    className={
                      "relative flex min-h-[44px] items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-[11px] font-bold leading-snug transition-colors " +
                      (moduleIndex === i
                        ? "border-brand/30 bg-[#e7f3ed] text-brand"
                        : "border-line bg-white text-muted hover:border-brand/40 hover:text-brand")
                    }
                  >
                    <span
                      className={
                        "grid size-5 shrink-0 place-items-center rounded-full text-[10px] " +
                        (moduleIndex === i
                          ? "bg-brand text-white"
                          : "bg-[#eff3ee] text-brand")
                      }
                    >
                      {i + 1}
                    </span>

                    <span>{item.name}</span>
                  </button>
                ))}
              </div>

              {/* Animated module details */}

              <div
                className="mt-3 min-h-[66px] border-l-2 border-mint pl-3"
                aria-live="polite"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={role.id + ":" + activeModule.id}
                    initial={reduce ? false : { opacity: 0, y: 5 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: reduce ? 0 : 0.18,
                    }}
                  >
                    <p className="text-xs font-bold text-brand">
                      {activeModule.hours} hours
                      {" · "}
                      {activeModule.name}
                    </p>

                    <p className="mt-1 text-xs leading-[1.65] text-muted">
                      {activeModule.objective || activeModule.description}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <Link
              to={"/roadmaps/" + role.id}
              className="group mt-3 flex items-center justify-between gap-3 border-t border-line pt-3 text-xs font-bold text-brand sm:text-sm"
            >
              See the complete roadmap
              <ArrowUpRight
                size={17}
                className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
