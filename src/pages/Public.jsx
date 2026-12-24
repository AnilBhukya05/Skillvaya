import HowItWorksPreview from "../components/HowItWorksPreview";
import HomeHero from "../components/HomeHero";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Layers,
  MapPin,
  Route,
  Target,
  BookOpen,
  Search,
  SlidersHorizontal,
  X,
  CalendarDays,
  Lock,
  SquarePen,
  FolderKanban,
  ExternalLink,
} from "lucide-react";
import {
  ROLES,
  roleById,
  duration,
  categories,
  categoryCopy,
  totals,
} from "../catalog";
import { quizzes, useApp } from "../state";
import {
  Btn,
  Heading,
  RoleCard,
  ResourceCard,
  SearchBox,
  Empty,
  container,
  field,
  panel,
  iconFor,
} from "../components/Shared";
import {
  Counter,
  Reveal,
  Stagger,
  StaggerItem,
  ProgressBar,
} from "../components/Motion";

const featured = ["frontend", "data", "design", "cloud"];
const ease = [0.21, 0.7, 0.26, 1];
function JourneyPreview({ initial = "frontend", compact = false }) {
  const [selected, setSelected] = useState(initial),
    reduce = useReducedMotion(),
    selectId = useId();
  const role = roleById(selected) || ROLES[0],
    Icon = iconFor(role);
  return (
    <div
      className={
        "relative bg-white border border-line rounded-[20px] p-5 sm:p-6 shadow-soft " +
        (compact ? "" : "")
      }
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <p className="font-bold text-ink text-sm">Preview a career</p>
          <p className="text-[11px] mt-1 text-muted">Explore a sample path</p>
        </div>
        <Route size={24} strokeWidth={1.6} className="text-brand" />
      </div>
      <label className="sr-only" htmlFor={selectId}>
        Select a career to preview
      </label>
      <select
        id={selectId}
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
        className={field + " !py-2.5"}
      >
        {ROLES.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name}
          </option>
        ))}
      </select>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={role.id}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 1 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="mt-5"
        >
          <div className="flex items-center gap-3 mb-5">
            <div
              className="w-10 h-10 rounded-lg grid place-items-center text-brand"
              style={{ background: role.color }}
            >
              <Icon size={22} />
            </div>
            <div>
              <p className="font-bold text-sm">{role.name}</p>
              <p className="text-xs text-muted mt-1">
                {role.modules.length} modules · {duration(role)} hours
              </p>
            </div>
          </div>
          <div className="relative ml-2 flex flex-col gap-4">
            <div className="absolute left-[8px] top-2 bottom-2 w-px bg-line" />
            <motion.div
              aria-hidden="true"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: reduce ? 0 : 0.7, ease }}
              className="absolute origin-top left-[8px] top-2 h-[68%] w-px bg-mint"
            />
            {role.modules.slice(0, 3).map((m, i) => (
              <motion.div
                initial={reduce ? false : { opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.09, duration: 0.28 }}
                key={m.id}
                className="relative flex items-center gap-3"
              >
                <span
                  className={
                    "z-10 w-[17px] h-[17px] rounded-full border-2 border-brand bg-white grid place-items-center " +
                    (i === 0 ? "!bg-brand" : "")
                  }
                >
                  {i === 0 && (
                    <span className="w-1.5 h-1.5 bg-white rounded-full" />
                  )}
                </span>
                <span className="text-xs text-ink">{m.name}</span>
              </motion.div>
            ))}
            <div className="flex items-center gap-3 relative">
              <Target size={17} className="text-brand bg-white" />
              <span className="text-xs text-muted">Portfolio project</span>
            </div>
          </div>
          <Link
            to={"/roadmaps/" + role.id}
            className="mt-5 pt-4 border-t border-line flex items-center justify-between text-xs font-bold text-brand"
          >
            See the complete roadmap
            <ArrowUpRight size={17} />
          </Link>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
export function Home() {
  const reduce = useReducedMotion();
  const [homeCategory, setHomeCategory] = useState("All paths"); const homeRoles = homeCategory === "All paths" ? featured.map(roleById).filter(Boolean) : ROLES.filter((role) => role.category === homeCategory).slice(0, 4);
  const [homeStep, setHomeStep] = useState("Choose a direction");
  return (
    <>
      <HomeHero />
      <Reveal
        className={
          container +
          " grid grid-cols-2 lg:grid-cols-4 py-7 sm:py-10 border-b border-line gap-y-6"
        }
      >
        {[
          [totals.roles, "Career paths"],
          [totals.modules, "Learning modules"],
          [totals.projects, "Hands-on projects"],
          [Object.keys(quizzes).length, "Practice questions"],
        ].map(([n, label], i) => (
          <div
            key={label}
            className={
              "text-center px-3 " +
              (i % 2 ? "border-l border-line" : "") +
              (i === 2 ? " lg:border-l lg:border-line" : "")
            }
          >
            <p className="text-3xl sm:text-4xl text-brand font-bold">
              <Counter value={n} />
            </p>
            <p className="text-xs sm:text-sm text-muted mt-1">{label}</p>
          </div>
        ))}
      </Reveal>
      <section className={container + " py-16 sm:py-20"}>
        <Reveal>
          <Heading
            title="Find a path that fits you"
            action={
              <Btn to="/explore" variant="secondary">
                All career paths <ArrowUpRight size={16} />
              </Btn>
            }
          >
            Explore a new direction or build on skills you already have.
          </Heading>
        </Reveal>
<div className="mb-6 rounded-[24px] bg-[#e9f5ec] p-5 sm:p-6"><p className="mb-3 text-sm font-bold text-ink">Explore by field</p><div role="group" aria-label="Filter career paths" className="flex flex-wrap gap-2">{categories.map((cat) => <button key={cat} type="button" aria-pressed={homeCategory === cat} onClick={() => setHomeCategory(cat)} className={"rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 " + (homeCategory === cat ? "border-[#103f3b] bg-[#103f3b] text-white" : "border-[#bad7c6] bg-white text-[#103f3b] hover:bg-[#d8efdf]")}>{cat}</button>)}</div><p className="mt-3 text-xs text-muted" aria-live="polite">{homeCategory === "All paths" ? "Featured paths" : "Showing " + homeCategory + " paths"} · Select a field to explore</p></div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">{homeRoles.map((role) => <div key={role.id} className="h-full transition-transform duration-200 hover:-translate-y-1"><RoleCard role={role} /></div>)}</div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 mt-8 gap-x-6 gap-y-1">
          {categories.slice(1).map((cat) => (
            <Reveal key={cat}>
              <Link
                to={"/explore?category=" + encodeURIComponent(cat)}
                className="group flex items-center justify-between gap-5 border-b border-line py-4"
              >
                <div>
                  <p className="text-sm font-bold text-ink group-hover:text-brand transition-colors">
                    {cat}
                  </p>
                  <p className="text-xs mt-1 text-muted">
                    {ROLES.filter((r) => r.category === cat).length} paths ·{" "}
                    {categoryCopy[cat]}
                  </p>
                </div>
                <ArrowRight
                  size={18}
                  className="text-brand shrink-0 transition-transform group-hover:translate-x-1"
                />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="bg-[#f3f8f4] py-16 sm:py-20">
        <div
          className={
            container +
            " grid lg:grid-cols-[.85fr_1.15fr] gap-9 lg:gap-20 items-center"
          }
        >
          <Reveal>
            <h2 className="text-3xl sm:text-[2.6rem] font-bold leading-[1.2] tracking-[-.04em]">
              From where you are{" "}
              <span className="font-script block text-brand text-[1.35em] leading-none mt-2">
                to where you want to be.
              </span>
            </h2>
            <p className="text-muted leading-relaxed mt-5 max-w-lg">
              A clear learning process, not an endless list of tutorials. Every
              path connects knowledge, hands-on work and real progress.
            </p>
            <Btn to="/onboarding" className="mt-6">
              Create my learning plan <ArrowRight size={17} />
            </Btn>
          </Reveal>
          <Stagger className="relative space-y-2">
            <div
              className="absolute left-6 top-10 bottom-10 bg-brand/15 w-px"
              aria-hidden="true"
            />
            {[
              {
                i: Compass,
                t: "Choose a direction",
                d: "Explore roles and compare what each learning journey involves.",
              },
              {
                i: SlidersHorizontal,
                t: "Set your starting point",
                d: "Select skills you know and the time you can commit each week.",
              },
              {
                i: BookOpen,
                t: "Learn by doing",
                d: "Work through linked lessons, practical exercises and short checks.",
              },
              {
                i: Target,
                t: "Build evidence",
                d: "Finish portfolio projects and track the progress you actually make.",
              },
            ].map(({ i: Icon, t, d }) => (
              <StaggerItem key={t}>
          <div className="relative group flex items-start gap-4 p-4 rounded-xl border border-line bg-white/70 transition-shadow hover:shadow-sm">
                  <div className="w-12 h-12 shrink-0 bg-white border border-line text-brand rounded-full grid place-items-center relative">
                    <Icon strokeWidth={1.7} size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold">{t}</h3>
                    <p className="text-muted text-sm leading-relaxed mt-1">
                      {d}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
      <section className={container + " py-16 sm:py-20"}>
        <Reveal>
          <Heading title="A roadmap you can actually use">
            Try the interactive path preview, compare options and turn learning
            into something you can show.
          </Heading>
        </Reveal>
        <div className="grid lg:grid-cols-2 gap-7">
          <Reveal>
            <div className="bg-[#edf5ef] border border-line rounded-[24px] p-7 sm:p-9 h-full">
              <h3 className="font-bold text-2xl mb-3 tracking-tight">
                Compare before committing
              </h3>
              <p className="text-sm leading-relaxed text-muted mb-6">
                See curriculum effort, core skills, and projects for two career
                paths side by side. Then choose a realistic plan.
              </p>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {["frontend", "backend"].map((id) => {
                  const r = roleById(id);
                  return (
                    <div
                      key={id}
                      className="bg-white rounded-xl p-4 border border-line"
                    >
                      <p className="font-bold text-sm">{r.name}</p>
                      <p className="mt-3 font-bold text-brand text-2xl">
                        {duration(r)}
                        <span className="text-xs text-muted"> hrs</span>
                      </p>
                      <p className="text-xs text-muted mt-1">
                        {r.modules.length} learning modules
                      </p>
                    </div>
                  );
                })}
              </div>
              <Btn to="/explore" variant="secondary">
                Compare careers <ArrowUpRight size={16} />
              </Btn>
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <JourneyPreview initial="data" compact />
          </Reveal>
        </div>
      </section>
      <section className={container + " pb-16"}>
        <Reveal>
          <Heading title="Frequently asked questions" />
        </Reveal>
        <div className="mx-auto border-t border-line">
          {[
            [
              "Does Skillvaya teach every skill itself?",
              "Skillvaya organizes learning through curated third-party documentation, practice tasks and projects. It is not a classroom or a formal certification program.",
            ],
            [
              "Can I start with no experience?",
              "Yes. Each path starts with foundational topics. You can also mark familiar skills for review, rather than repeat everything.",
            ],
            [
              "Can I change the time I can study?",
              "Yes. Update your weekly hours in Settings and your remaining schedule is recalculated.",
            ],
            [
              "Will completing a roadmap guarantee employment?",
              "No. Roadmaps are starter learning plans and practical evidence. Job readiness depends on further practice, experience and employer requirements.",
            ],
          ].map(([q, a]) => (
            <details className="group border-b border-line py-5" key={q}>
              <summary className="flex justify-between items-center gap-3 font-bold text-sm sm:text-base cursor-pointer list-none">
                {q}
                <ChevronDown
                  size={20}
                  className="text-brand group-open:rotate-180 transition-transform"
                />
              </summary>
              <p className="text-sm text-muted leading-relaxed mt-3 max-w-3xl">
                {a}
              </p>
            </details>
          ))}
        </div>
      </section>
      <div className={container + " pb-16"}>
        <Reveal>
          <div className="rounded-[24px] bg-brand text-white p-8 sm:p-11 flex flex-wrap items-center justify-between gap-6">
            <div>
              <h2 className="font-bold text-2xl sm:text-3xl">
                Ready to find{" "}
                <span className="font-script text-[1.4em] text-[#a9e6c9]">
                  your direction?
                </span>
              </h2>
              <p className="text-white/80 text-sm mt-2">
                Choose a path and make the next step yours.
              </p>
            </div>
            <Btn to="/onboarding" variant="secondary">
              Build my roadmap <ArrowRight size={17} />
            </Btn>
          </div>
        </Reveal>
      </div>
    </>
  );
}
function Comparison({ selected, onRemove, onClose }) {
  const roles = selected.map(roleById).filter(Boolean),
    closeRef = useRef(null);
  useEffect(() => {
    const prior = document.activeElement;
    closeRef.current?.focus();
    const fn = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const modal = closeRef.current?.closest("[role=dialog]");
        const elements = [
          ...(modal?.querySelectorAll(
            "button:not([disabled]),a[href],select,input,textarea",
          ) || []),
        ];
        const first = elements[0],
          last = elements[elements.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", fn);
    return () => {
      document.removeEventListener("keydown", fn);
      prior?.focus();
    };
  }, []);
  return (
    <div
      className="fixed inset-0 z-[65] grid place-items-center p-3 sm:p-6 bg-black/35"
      role="presentation"
      onClick={onClose}
    >
      <motion.section
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="bg-white rounded-2xl p-5 sm:p-7 max-w-3xl w-full max-h-[88vh] overflow-auto shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-label="Compare careers"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="font-bold text-xl sm:text-2xl">
              Compare career paths
            </h2>
            <p className="mt-2 text-xs text-muted">
              Compare learning scope, not salary or hiring guarantees.
            </p>
          </div>
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Close comparison"
            className="p-2 rounded-lg hover:bg-sage"
          >
            <X />
          </button>
        </div>
        <div className="grid sm:grid-cols-2 gap-3 sm:gap-5">
          {roles.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-line p-4 sm:p-6"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-lg">{r.name}</h3>
                <button
                  onClick={() => onRemove(r.id)}
                  className="text-muted p-1"
                  aria-label={"Remove " + r.name}
                >
                  <X size={17} />
                </button>
              </div>
              <p className="text-sm text-muted mt-3">{r.outcome}</p>
              <p className="font-bold text-brand text-xl mt-4">
                {duration(r)} hrs
              </p>
              <p className="text-xs text-muted mt-1">
                {r.modules.length} modules · {Math.ceil(duration(r) / 8)}{" "}
                estimated weeks at 8 hours/week
              </p>
              <div className="mt-5 border-t border-line pt-4">
                <p className="font-bold text-sm mb-3">Skills you'll practice</p>
                <ul className="space-y-2">
                  {r.modules.map((m) => (
                    <li key={m.id} className="flex gap-2 text-xs text-muted">
                      <Check size={15} className="text-brand shrink-0" />
                      {m.name}
                    </li>
                  ))}
                </ul>
              </div>
              <Btn to={"/onboarding?role=" + r.id} className="mt-5 w-full">
                Choose this path
              </Btn>
            </div>
          ))}
        </div>
        {roles.length < 2 && (
          <p className="mt-4 text-sm text-muted">
            Select a second path to compare two options.
          </p>
        )}
      </motion.section>
    </div>
  );
}
export function Explore() {
  const [params, setParams] = useSearchParams(),
    [q, setQ] = useState(""),
    [sort, setSort] = useState("recommended"),
    [selected, setSelected] = useState([]),
    [compareOpen, setCompareOpen] = useState(false);
  const filter = params.get("category") || "All paths";
  const list = useMemo(
    () =>
      ROLES.filter(
        (r) =>
          (filter === "All paths" || r.category === filter) &&
          [r.name, r.category, r.description, ...r.modules.map((m) => m.name)]
            .join(" ")
            .toLowerCase()
            .includes(q.trim().toLowerCase()),
      ).sort((a, b) =>
        sort === "hours"
          ? duration(a) - duration(b)
          : sort === "name"
            ? a.name.localeCompare(b.name)
            : 0,
      ),
    [filter, q, sort],
  );
  const toggle = (id) =>
    setSelected((old) =>
      old.includes(id)
        ? old.filter((x) => x !== id)
        : old.length < 2
          ? [...old, id]
          : old,
    );
  return (
    <div className={container + " py-10 sm:py-16 pb-24"}>
      <Reveal>
        <Heading
          eyebrow="Career explorer"
          title="Find the work you want to grow into."
        >
          Search {ROLES.length} technology and digital starter paths. Compare
          the skills, estimated effort and practical projects.
        </Heading>
      </Reveal>
      <div className="sticky top-[75px] z-20 bg-white/95 backdrop-blur py-3 border-b border-line mb-5">
        <div className="grid md:grid-cols-[1fr_190px] gap-3">
          <SearchBox value={q} onChange={setQ} />
          <select
            aria-label="Sort careers"
            className={field}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="recommended">Recommended order</option>
            <option value="hours">Shortest effort</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              onClick={() =>
                setParams(cat === "All paths" ? {} : { category: cat })
              }
              aria-pressed={filter === cat}
              key={cat}
              className={
                "px-3 py-2 rounded-lg border text-xs font-bold transition-colors " +
                (filter === cat
                  ? "text-white bg-brand border-brand"
                  : "bg-white text-muted border-line hover:bg-sage hover:text-brand")
              }
            >
              {cat}
              {cat !== "All paths" &&
                " " + ROLES.filter((r) => r.category === cat).length}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-between items-center gap-3 mb-5">
        <p className="text-sm text-muted">
          {list.length} {list.length === 1 ? "career path" : "career paths"}{" "}
          found
        </p>
        <button
          onClick={() => {
            setQ("");
            setParams({});
            setSort("recommended");
          }}
          className="text-sm font-bold text-brand hover:underline"
        >
          Reset filters
        </button>
      </div>
      {list.length ? (
        <motion.div
          layout
          className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5"
        >
          <AnimatePresence initial={false}>
            {list.map((r) => (
              <motion.div
                layout="position"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.22 }}
                key={r.id}
              >
                <RoleCard
                  role={r}
                  compare={selected.includes(r.id)}
                  compareDisabled={
                    selected.length >= 2 && !selected.includes(r.id)
                  }
                  onCompare={toggle}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <Empty
          title="No paths match your search"
          description="Try a role name, skill or different category."
        />
      )}
      <AnimatePresence>
        {selected.length > 0 && (
          <motion.div
            initial={{ y: 70, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 70, opacity: 0 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-brand-dark text-white rounded-xl shadow-xl p-3 flex flex-wrap items-center gap-2 max-w-[94vw] w-max"
          >
            <span className="text-xs font-bold ml-2">
              {selected.length}/2 paths selected
            </span>
            {selected.map((id) => (
              <button
                key={id}
                onClick={() => toggle(id)}
                className="flex items-center text-xs bg-white/15 px-2 py-2 rounded-lg gap-1"
              >
                {roleById(id).name}
                <X size={14} />
              </button>
            ))}
            <Btn
              variant="secondary"
              className="!py-2"
              disabled={selected.length < 2}
              onClick={() => setCompareOpen(true)}
            >
              Compare
            </Btn>
          </motion.div>
        )}
      </AnimatePresence>
      {compareOpen && (
        <Comparison
          selected={selected}
          onRemove={toggle}
          onClose={() => setCompareOpen(false)}
        />
      )}
    </div>
  );
}
export function PublicRoadmap() {
  const { slug } = useParams(),
    role = roleById(slug),
    [open, setOpen] = useState(null),
    [hours, setHours] = useState(8),
    reduce = useReducedMotion();
  if (!role)
    return (
      <div className={container + " py-16"}>
        <Empty title="Career path not found" />
      </div>
    );
  const Icon = iconFor(role);
  return (
    <div className="bg-canvas min-h-screen">
      <div className={container + " py-10 sm:py-14"}>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-xs font-bold text-brand mb-6"
        >
          <ArrowLeft size={16} /> All career paths
        </Link>
        <Reveal>
          <div className="rounded-[24px] bg-white border border-line p-6 sm:p-9">
            <div className="flex flex-wrap gap-5 items-start justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-brand text-sm mb-3">
                  <Icon size={22} />
                  {role.category}
                </div>
                <h1 className="font-bold text-3xl sm:text-4xl tracking-tight">
                  {role.name}
                </h1>
                <p className="mt-4 text-muted max-w-2xl leading-relaxed">
                  {role.outcome}
                </p>
              </div>
              <Btn to={"/onboarding?role=" + role.id}>
                Personalize my roadmap
                <ArrowRight size={17} />
              </Btn>
            </div>
            <div className="mt-6 pt-6 border-t border-line grid grid-cols-3 gap-3 sm:gap-6">
              {[
                [role.modules.length, "Modules"],
                [duration(role), "Estimated hours"],
                [role.projects.length, "Portfolio projects"],
              ].map(([n, label]) => (
                <div key={label}>
                  <p className="font-bold text-brand text-xl sm:text-3xl">
                    <Counter value={n} />
                  </p>
                  <p className="text-[11px] sm:text-sm text-muted mt-1">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
        <div className="grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,.8fr)] gap-6 mt-8">
          <section>
            <Heading title="Your learning sequence">
              Open a milestone to see its learning outcome and resource.
            </Heading>
            <div className="relative space-y-3">
              <div className="absolute left-[21px] top-7 bottom-7 w-px bg-brand/25" />
              {role.modules.map((m, i) => (
                <motion.div
                  key={m.id}
                  initial={reduce ? false : { opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(i * 0.045, 0.2),
                  }}
                  className="flex gap-3 items-start"
                >
                  <div className="relative shrink-0 w-11 h-11 grid place-items-center rounded-full border border-brand/25 bg-white text-brand font-bold text-sm z-10">
                    {i + 1}
                  </div>
                  <div className="flex-1 rounded-xl border border-line bg-white">
                    <button
                      onClick={() => setOpen(open === m.id ? null : m.id)}
                      aria-expanded={open === m.id}
                      className="w-full flex justify-between text-left items-center gap-3 p-4"
                    >
                      <div>
                        <h3 className="font-bold text-sm sm:text-base">
                          {m.name}
                        </h3>
                        <p className="text-xs text-muted mt-1">
                          {m.hours} hours
                        </p>
                      </div>
                      <ChevronDown
                        size={19}
                        className={
                          "text-brand shrink-0 transition-transform " +
                          (open === m.id ? "rotate-180" : "")
                        }
                      />
                    </button>
                    <AnimatePresence>
                      {open === m.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-line px-4 py-4 text-sm text-muted space-y-3">
                            <p>{m.objective}</p>
                            <p>
                              <span className="font-bold text-ink">
                                Try it:
                              </span>{" "}
                              {m.exercise}
                            </p>
                            <a
                              href={m.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold text-brand inline-flex gap-1 items-center"
                            >
                              {m.resource}
                              <ExternalLink size={14} />
                            </a>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
          <aside className="space-y-5">
            <div className={panel + " lg:sticky lg:top-28"}>
              <h2 className="font-bold text-lg">Try your weekly schedule</h2>
              <p className="text-sm text-muted mt-2">
                A planning estimate, based on the curriculum hours.
              </p>
              <label className="block mt-6 mb-1 text-sm font-bold" htmlFor="rh">
                Hours per week: {hours}
              </label>
              <input
                type="range"
                id="rh"
                min="2"
                max="40"
                value={hours}
                onChange={(e) => setHours(+e.target.value)}
                className="w-full accent-brand"
              />
              <div className="mt-4 bg-sage rounded-xl p-4">
                <p className="font-bold text-brand text-3xl">
                  {Math.ceil(duration(role) / hours)} weeks
                </p>
                <p className="text-xs text-muted mt-1">
                  Estimated learning time; your pace may vary.
                </p>
              </div>
              <h3 className="font-bold text-sm mt-6 mb-3">
                Project milestones
              </h3>
              {role.projects.map((p) => (
                <div className="border-t border-line py-3" key={p.id}>
                  <p className="text-sm font-bold">{p.name}</p>
                  <p className="text-xs text-muted mt-1">{p.difficulty}</p>
                </div>
              ))}
              <Btn
                to={"/onboarding?role=" + role.id + "&hours=" + hours}
                className="w-full mt-4"
              >
                Use this schedule <ArrowRight size={16} />
              </Btn>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
export function Resources({ bookmarks = false, inside = false }) {
  const { state } = useApp(),
    [q, setQ] = useState(""),
    [role, setRole] = useState("all"),
    [page, setPage] = useState(1);
  const list = useMemo(
    () =>
      ROLES.flatMap((r) => r.modules.map((m) => ({ r, m }))).filter(
        ({ r, m }) =>
          (role === "all" || role === r.id) &&
          (!bookmarks || state.bookmarks.includes(r.id + ":" + m.id)) &&
          [r.name, m.name, m.resource, m.objective]
            .join(" ")
            .toLowerCase()
            .includes(q.trim().toLowerCase()),
      ),
    [q, role, bookmarks, state.bookmarks],
  );
  useEffect(() => setPage(1), [q, role, bookmarks]);
  return (
    <div className={inside ? "" : container + " py-12 sm:py-16"}>
      <Heading
        title={
          bookmarks ? "Saved resources" : "Your library of learning resources"
        }
      >
        {bookmarks
          ? "Return to materials you saved while exploring."
          : "Explore curated documentation and learning materials, by skill or role."}
      </Heading>
      <div className="grid sm:grid-cols-[1fr_270px] gap-3 mb-5">
        <SearchBox
          value={q}
          onChange={setQ}
          placeholder="Search a topic, provider or skill…"
        />
        <select
          className={field}
          aria-label="Filter resources by career"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="all">All career paths</option>
          {ROLES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>
      <p className="mb-5 text-sm text-muted">
        {list.length} learning resources
      </p>
      {list.length ? (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {list.slice(0, page * 12).map(({ r, m }) => (
              <ResourceCard key={r.id + ":" + m.id} role={r} moduleId={m.id} />
            ))}
          </div>
          {page * 12 < list.length && (
            <div className="text-center mt-8">
              <Btn variant="secondary" onClick={() => setPage((p) => p + 1)}>
                Show more resources ({Math.min(12, list.length - page * 12)})
              </Btn>
            </div>
          )}
        </>
      ) : (
        <Empty
          title={bookmarks ? "No saved resources yet" : "No resources found"}
          description="Try a different query or career."
          action="Explore resources"
          to={inside ? "/app/resources" : "/resources"}
        />
      )}
    </div>
  );
}
export function Onboarding() {
  const [params] = useSearchParams(),
    nav = useNavigate(),
    { state, create, live } = useApp(),
    reduce = useReducedMotion();
  const [draft] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("sv-v3-draft") || "null");
    } catch {
      return null;
    }
  });
  const [step, setStep] = useState(
    draft?.roleId && draft.roleId === params.get("role") ? 2 : 0,
  );
  const stepHeading = useRef(null); useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); stepHeading.current?.focus({ preventScroll: true }); }, [step]);
  const [id, setId] = useState(params.get("role") || state.plan?.roleId || ""),
    [known, setKnown] = useState(
      draft?.roleId === params.get("role")
        ? draft.known
        : state.plan?.roleId === params.get("role")
          ? state.plan.steps.filter((s) => s.review).map((s) => s.id)
          : [],
    );
  const [hours, setHours] = useState(
      draft?.roleId === params.get("role")
        ? draft.hours
        : Math.min(
            40,
            Math.max(2, +params.get("hours") || state.plan?.hours || 8),
          ),
    ),
    [preference, setPreference] = useState(
      draft?.roleId === params.get("role") ? draft.preference : "Mixed",
    ),
    [q, setQ] = useState(""),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState("");
  const role = roleById(id),
    remaining =
      role?.modules
        .filter((m) => !known.includes(m.id))
        .reduce((n, m) => n + m.hours, 0) || 0;
  const choose = async () => {
    if (live && !state.profile) {
      sessionStorage.setItem(
        "sv-v3-draft",
        JSON.stringify({ roleId: id, known, hours, preference }),
      );
      nav("/signup?next=" + encodeURIComponent("/onboarding?role=" + id));
      return;
    }
    setBusy(true);
    setErr("");
    try {
      await create(id, hours, known, preference);
      sessionStorage.removeItem("sv-v3-draft");
      nav("/app");
    } catch (e) {
      setErr(e?.response?.data?.error || e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="bg-canvas">
      <div
        className={
          container +
          " py-10 sm:py-14 grid lg:grid-cols-[minmax(0,1.7fr)_minmax(0,.9fr)] gap-6 max-w-[1150px]"
        }
      >
        <div className={panel + " !p-5 sm:!p-8"}>
          <div className="flex justify-between items-center gap-3 mb-3">
            <p className="font-bold text-sm text-brand">Build your roadmap</p>
            <span ref={stepHeading} tabIndex={-1} className="text-xs text-muted focus:outline-none">Step {step + 1} of 3</span>
          </div>
          <ProgressBar value={((step + 1) * 100) / 3} />
          <div className="grid grid-cols-3 gap-2 mt-3 mb-7">
            {["Career goal", "Starting skills", "Plan & schedule"].map(
              (x, i) => (
                <span
                  className={
                    "text-[11px] sm:text-xs " +
                    (i === step ? "font-bold text-brand" : "text-muted")
                  }
                  key={x}
                >
                  {x}
                </span>
              ),
            )}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={reduce ? false : { opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 1 } : { opacity: 0, x: -10 }}
              transition={{ duration: 0.25 }}
            >
              {step === 0 && (
                <>
                  <Heading title="What direction interests you?">
                    Select one path. You can change it later.
                  </Heading>
                  <SearchBox
                    value={q}
                    onChange={setQ}
                    placeholder="Search available careers…"
                  />
                  <div className="mt-4 grid sm:grid-cols-2 gap-3 max-h-[480px] overflow-y-auto pr-1">
                    {ROLES.filter((r) =>
                      [r.name, r.category]
                        .join(" ")
                        .toLowerCase()
                        .includes(q.toLowerCase()),
                    ).map((r) => {
                      const Icon = iconFor(r);
                      return (
                        <button
                          key={r.id}
                          onClick={() => {
                            if (id !== r.id) setKnown([]);
                            setId(r.id);
                          }}
                          aria-pressed={id === r.id}
                          className={
                            "flex gap-3 items-start rounded-xl text-left border p-4 transition-colors " +
                            (id === r.id
                              ? "border-brand bg-sage"
                              : "border-line hover:border-brand/55")
                          }
                        >
                          <Icon size={22} className="text-brand shrink-0" />
                          <div>
                            <p className="font-bold text-sm">{r.name}</p>
                            <p className="text-xs text-muted mt-1">
                              {r.modules.length} modules · {r.category}
                            </p>
                          </div>
                          {id === r.id && (
                            <CheckCircle2
                              size={17}
                              className="ml-auto text-brand shrink-0"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
              {step === 1 && role && (
                <>
                  <Heading title="What do you already know?">
                    Select familiar topics. They are marked for review, not
                    certified as completed.
                  </Heading>
                  <div className="space-y-2">
                    {role.modules.map((m) => (
                      <label
                        key={m.id}
                        className={
                          "flex items-start gap-3 p-4 rounded-xl border cursor-pointer " +
                          (known.includes(m.id)
                            ? "border-brand bg-sage"
                            : "border-line hover:bg-canvas")
                        }
                      >
                        <input
                          type="checkbox"
                          checked={known.includes(m.id)}
                          onChange={() =>
                            setKnown((k) =>
                              k.includes(m.id)
                                ? k.filter((x) => x !== m.id)
                                : [...k, m.id],
                            )
                          }
                          className="w-5 h-5 accent-brand shrink-0"
                        />
                        <div>
                          <p className="font-bold text-sm">{m.name}</p>
                          <p className="text-xs text-muted mt-1">
                            {m.hours} learning hours
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </>
              )}
              {step === 2 && role && (
                <>
                  <Heading title="Build a plan for your real life.">
                    Adjust the schedule and pick the way you prefer to learn.
                  </Heading>
                  <label className="block font-bold text-sm" htmlFor="hours">
                    Weekly study time
                  </label>
                  <div className="flex justify-between items-center gap-3 mt-2">
                    <span className="font-bold text-brand text-3xl">
                      {hours} hrs
                    </span>
                    <span className="text-sm text-muted">per week</span>
                  </div>
                  <input
                    id="hours"
                    type="range"
                    min="2"
                    max="40"
                    className="w-full accent-brand my-5"
                    value={hours}
                    onChange={(e) => setHours(+e.target.value)}
                  />
                  <div className="flex items-center gap-2 flex-wrap">
                    {[5, 8, 12, 20].map((n) => (
                      <button
                        className={
                          "rounded-lg border px-3 py-2 text-xs font-bold " +
                          (hours === n
                            ? "border-brand bg-sage text-brand"
                            : "border-line text-muted")
                        }
                        key={n}
                        onClick={() => setHours(n)}
                      >
                        {n} hours
                      </button>
                    ))}
                  </div>
                  <p className="font-bold text-sm mt-7 mb-3">
                    Learning preference
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {[
                      "Mixed",
                      "Documentation",
                      "Video",
                      "Practical exercises",
                    ].map((p) => (
                      <button
                        key={p}
                        aria-pressed={preference === p}
                        onClick={() => setPreference(p)}
                        className={
                          "text-left rounded-lg border p-3 text-sm " +
                          (preference === p
                            ? "border-brand bg-sage font-bold"
                            : "border-line hover:bg-canvas")
                        }
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-muted">
                    Preference is saved as a planning guide; the current
                    resource catalog is primarily documentation and hands-on
                    tasks.
                  </p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          {err && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {err}
            </p>
          )}
          {step === 2 && state.plan && state.plan.roleId !== id && (
            <p className="mt-4 p-3 bg-[#fff6e9] rounded-lg text-xs text-[#795a25]">
              Creating a different career roadmap replaces your current active
              roadmap. Saved resources and project records remain in your
              account. You can export your current plan from Settings first.
            </p>
          )}
          <div className="mt-8 pt-5 border-t border-line flex items-center justify-between gap-3">
            <Btn
              variant="secondary"
              onClick={() =>
                step > 0 ? setStep((s) => s - 1) : nav("/explore")
              }
            >
              <ArrowLeft size={16} />
              Back
            </Btn>
            {step < 2 ? (
              <Btn disabled={!role} onClick={() => setStep((s) => s + 1)}>
                Continue
                <ArrowRight size={16} />
              </Btn>
            ) : (
              <Btn disabled={busy || !role} onClick={choose}>
                {busy ? "Creating plan…" : "Create my roadmap"}
                <ArrowRight size={16} />
              </Btn>
            )}
          </div>
        </div>
        <aside>
          <div className={panel + " lg:sticky lg:top-28"}>
            <Compass size={26} className="text-brand mb-3" />
            <h2 className="font-bold text-lg">Your plan preview</h2>
            {role ? (
              <>
                <h3 className="mt-5 font-bold text-brand">{role.name}</h3>
                <p className="text-sm text-muted mt-2 leading-relaxed">
                  {role.outcome}
                </p>
                <div className="mt-5 rounded-xl bg-sage p-4">
                  <p className="text-xs text-muted">Estimated remaining time</p>
                  <p className="font-bold text-brand text-2xl mt-1">
                    {Math.ceil(remaining / hours)} weeks
                  </p>
                  <p className="text-xs text-muted mt-1">
                    {remaining} hours · {known.length} review topics
                  </p>
                </div>
                <div className="mt-5 space-y-2">
                  {role.modules.slice(0, 4).map((m) => (
                    <p
                      key={m.id}
                      className="text-xs text-muted flex gap-2 items-center"
                    >
                      <span className="h-2 w-2 rounded-full bg-mint" />
                      {m.name}
                    </p>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-muted mt-4">
                Choose a role to see your estimated learning effort.
              </p>
            )}
            <p className="text-xs text-muted mt-5 leading-relaxed">
              Estimates are for this curriculum, not a job guarantee.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
export function About() {
  const reduce = useReducedMotion();
  const [introStep, setIntroStep] = useState(0);
  const [selectedRole, setSelectedRole] = useState("frontend");
  const [hours, setHours] = useState(8);

  const role = roleById(selectedRole) || ROLES[0];
  const totalHours = duration(role);
  const weeks = Math.ceil(totalHours / hours);

  const roleInputId = useId();
  const hoursInputId = useId();

  const [openFaq, setOpenFaq] = useState(null);
  const faqId = useId();

  const steps = [
    {
      icon: Compass,
      title: "Choose your career",
      description:
        "Compare career paths, skills, estimated effort and projects. Start with a direction that matches your interests.",
    },
    {
      icon: SlidersHorizontal,
      title: "Set your starting point",
      description:
        "Select the topics you already know and choose how many hours you can realistically study each week.",
    },
    {
      icon: Route,
      title: "Follow your roadmap",
      description:
        "Learn foundation concepts first and work through the next modules in order, with explanations, examples and references.",
    },
    {
      icon: SquarePen,
      title: "Practice what you learn",
      description:
        "Try practical problems, use hints when you get stuck, and compare your work with the expected result.",
    },
    {
      icon: CheckCircle2,
      title: "Test your understanding",
      description:
        "Answer topic questions, complete module tests and attempt the career final. Review mistakes before moving on.",
    },
    {
      icon: FolderKanban,
      title: "Build and document a project",
      description:
        "Apply your skills to a portfolio project. Record what you built, your decisions and the problems you solved.",
    },
  ];

  const benefits = [
    {
      icon: Clock,
      title: "A realistic schedule",
      description:
        "Balance learning with college, work or other commitments. Use the estimated effort to plan manageable study sessions.",
    },
    {
      icon: BookOpen,
      title: "Guided study",
      description:
        "Find topic explanations, worked examples and relevant learning references in one organized place.",
    },
    {
      icon: Target,
      title: "Practice with purpose",
      description:
        "Work on exercises that apply the concept. Check your output against expected results rather than only watching tutorials.",
    },
    {
      icon: CheckCircle2,
      title: "Learn from mistakes",
      description:
        "Use test feedback and explanations to identify gaps, revisit difficult topics and try again.",
    },
    {
      icon: Layers,
      title: "Skills that build together",
      description:
        "Understand which foundation modules come before more advanced ones, and keep track of what you have covered.",
    },
    {
      icon: FolderKanban,
      title: "Portfolio-ready work",
      description:
        "Use project ideas to build your own solutions and show practical evidence of your learning.",
    },
  ];

  const faqs = [
    [
      "Can I start without prior experience?",
      "Yes. Choose a beginner-friendly path and learn the foundation modules in order. Some advanced roles may require additional background, so read the roadmap before starting.",
    ],
    [
      "What if I already know some of the topics?",
      "During setup, select the skills you already know. They become review topics rather than disappearing completely, so you can revisit them whenever needed.",
    ],
    [
      "How long will it take to complete a career path?",
      "It depends on the curriculum, your weekly study time and existing knowledge. Use the study planner on this page for an estimate. Project work and revision can take additional time.",
    ],
    [
      "What happens after I finish a learning module?",
      "Practice the exercises, complete knowledge checks and review incorrect answers. When you can apply the concepts to a task, you can mark the module complete.",
    ],
    [
      "Are practice problems automatically graded?",
      "Multiple-choice tests receive automatic scores and answer explanations. Most practical exercises are self-reviewed using hints and expected results. The web playground supports basic HTML and CSS preview checks.",
    ],
    [
      "Do I need to pay for external learning materials?",
      "Skillvaya links to curated, free or publicly accessible learning resources. Some external platforms may offer separate paid content or require their own accounts.",
    ],
    [
      "Will completing a roadmap guarantee me a job?",
      "No. A roadmap helps you structure your learning and prepare practical work. Hiring also depends on your ability, portfolio, interview performance and employer requirements.",
    ],
    [
      "Is my learning progress saved?",
      "Your signed-in roadmap and module progress belong to your account. Detailed topic checkmarks and the latest expanded assessment scores are currently saved in your browser.",
    ],
  ];

  return (
    <div className={container + " py-12 sm:py-20"}>
      {/* HERO SECTION */}

      <section className="grid lg:grid-cols-2 overflow-hidden bg-[#f0e7d6]">
        <div className="p-7 sm:p-10 lg:p-12">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#955237]">
            A guide to Skillvaya
          </p>
          <h1 className="mt-6 font-serif text-4xl sm:text-5xl leading-[1.05] text-[#173e38]">
            Make room for
            <br />
            <em className="font-normal">what's next.</em>
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-[#35524c]">
            Choose a career, start from what you know and build skills at a pace
            that fits your life.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Btn to="/onboarding">
              Find my path <ArrowRight size={17} />
            </Btn>
            <Btn to="/explore" variant="secondary">
              Explore careers
            </Btn>
          </div>
        </div>
        <div className="bg-[#d6e2d2] p-7 sm:p-10 lg:p-12">
          <div className="flex justify-between gap-3 text-xs font-bold uppercase tracking-[0.14em] text-[#31574b]">
            <span>The route</span>
            <span>Select a step</span>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#8ba89b] pt-4">
            {["Choose", "Plan", "Build"].map((label, i) => (
              <button
                type="button"
                key={label}
                onClick={() => setIntroStep(i)}
                aria-pressed={introStep === i}
                className={
                  "text-left p-3 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173e38] " +
                  (introStep === i
                    ? "bg-[#173e38] text-white"
                    : "text-[#173e38] hover:bg-white/40")
                }
              >
                <span className="block text-xs">0{i + 1}</span>
                <span className="mt-2 block font-semibold">{label}</span>
              </button>
            ))}
          </div>
          <div
            className="mt-8 min-h-[9rem] border-l-4 border-[#b8613d] pl-5"
            aria-live="polite"
          >
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#955237]">
              Step 0{introStep + 1} / 03
            </p>
            <h2 className="mt-2 font-serif text-2xl text-[#173e38]">
              {steps[[0, 1, 5][introStep]].title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#35524c]">
              {steps[[0, 1, 5][introStep]].description}
            </p>
          </div>
        </div>
      </section>

      {/* LIBRARY OVERVIEW */}

      <section
        aria-label="Skillvaya library"
        className="mt-8 grid gap-5 border-y border-[#b9c8bc] py-6 sm:grid-cols-[1fr_3fr] sm:items-center"
      >
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#955237]">
          In the library
        </p>
        <dl className="grid grid-cols-3 gap-4">
          {[
            [totals.roles, "Career paths"],
            [totals.modules, "Learning modules"],
            [totals.projects, "Project ideas"],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col gap-1">
              <dt className="order-2 text-xs text-[#49635a]">{label}</dt>
              <dd className="font-serif text-3xl text-[#173e38]">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* HOW IT WORKS */}

      <section className="mt-20 sm:mt-24">
        <Reveal>
          <Heading title="How Skillvaya works">
            From choosing a career to applying what you learn, follow a clear
            sequence without guessing your next step.
          </Heading>
        </Reveal>

        <HowItWorksPreview steps={steps} />
      </section>

      {/* INTERACTIVE STUDY PLANNER */}

      <section className="mt-20 sm:mt-24 bg-canvas border border-line rounded-3xl p-5 sm:p-10 lg:p-12">
        <div className="grid lg:grid-cols-[.9fr_1.1fr] gap-8 items-start">
          <Reveal>
            <Heading title="Make time for your future">
              Try different career paths and weekly commitments to see how a
              learning plan could fit your schedule.
            </Heading>

            <label className="text-sm font-bold" htmlFor={roleInputId}>
              Career path
            </label>

            <select
              id={roleInputId}
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className={field + " mt-2"}
            >
              {ROLES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <div className="flex items-center justify-between mt-7">
              <label className="text-sm font-bold" htmlFor={hoursInputId}>
                Weekly study time
              </label>

              <span className="font-bold text-brand">{hours} hrs</span>
            </div>

            <input
              id={hoursInputId}
              type="range"
              min={2}
              max={40}
              step={1}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="w-full mt-4 accent-brand"
            />

            <div className="flex justify-between text-xs text-muted mt-1">
              <span>2 hours</span>
              <span>40 hours</span>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {[5, 8, 12, 20].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={hours === value}
                  onClick={() => setHours(value)}
                  className={
                    "px-4 py-2 rounded-lg border text-xs font-bold transition-colors " +
                    (hours === value
                      ? "bg-brand text-white border-brand"
                      : "bg-white border-line text-brand hover:bg-sage")
                  }
                >
                  {value} hrs
                </button>
              ))}
            </div>

            <Btn
              to={
                "/onboarding?role=" +
                encodeURIComponent(role.id) +
                "&hours=" +
                hours
              }
              className="mt-7"
            >
              Create my roadmap
              <ArrowRight size={17} />
            </Btn>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="bg-white border border-line rounded-2xl p-5 sm:p-7 shadow-soft">
              <p className="text-sm font-bold text-muted">
                Your estimated learning plan
              </p>

              <h3 className="mt-3 text-xl sm:text-2xl font-bold">
                {role.name}
              </h3>

              <div
                className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5"
                aria-live="polite"
              >
                {[
                  [role.modules.length, "Modules"],
                  [totalHours, "Estimated hours"],
                  [weeks, "Estimated weeks"],
                ].map(([value, label]) => (
                  <div key={label} className="bg-sage rounded-xl p-3 sm:p-4">
                    <p className="text-2xl text-brand font-bold">{value}</p>

                    <p className="text-xs text-muted mt-1">{label}</p>
                  </div>
                ))}
              </div>

              <h4 className="mt-6 font-bold text-sm">
                Start with these modules
              </h4>

              <ol className="mt-4 space-y-3">
                {role.modules.slice(0, 4).map((module, index) => (
                  <li
                    key={module.id}
                    className="flex items-center gap-3 border-b border-line pb-3"
                  >
                    <span className="shrink-0 w-8 h-8 rounded-full bg-canvas border border-line grid place-items-center text-brand text-xs font-bold">
                      {index + 1}
                    </span>

                    <span className="text-sm font-bold flex-1">
                      {module.name}
                    </span>

                    <span className="text-xs text-muted shrink-0">
                      {module.hours} hrs
                    </span>
                  </li>
                ))}
              </ol>

              <p className="mt-4 text-xs text-muted leading-relaxed">
                Estimates use the full curriculum hours. Your actual pace may
                vary with prior knowledge, practice and revision.
              </p>

              <Link
                to={"/roadmaps/" + role.id}
                className="mt-5 inline-flex gap-2 items-center text-brand text-sm font-bold hover:underline"
              >
                View full roadmap
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* LEARNING EXPERIENCE */}

      <section className="mt-20 sm:mt-24">
        <Reveal>
          <Heading title="Learning that goes beyond tutorials">
            Understand the concept, apply it, check your progress and build
            something you can explain.
          </Heading>
        </Reveal>

        <Stagger className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {benefits.map(({ icon: Icon, title, description }) => (
            <StaggerItem key={title}>
              <div className="flex gap-4 py-5 border-b border-line h-full">
                <Icon
                  size={25}
                  strokeWidth={1.7}
                  className="text-brand shrink-0 mt-1"
                />

                <div>
                  <h3 className="font-bold">{title}</h3>

                  <p className="mt-2 text-sm text-muted leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* WHO CAN USE SKILLVAYA */}

      <section className="mt-20 sm:mt-24">
        <Reveal>
          <Heading title="Start wherever you are">
            Choose a learning approach that fits your current situation.
          </Heading>
        </Reveal>

        <Stagger className="grid gap-4 md:grid-cols-3">
          {[
            [
              "Students and fresh graduates",
              "Build strong foundations and turn classroom knowledge into practical work for your portfolio.",
              "Start with one career path, complete the core modules and document a small project.",
            ],
            [
              "Career switchers",
              "Explore a new field without treating every skill as unfamiliar.",
              "Compare roles, mark skills you already know for review and schedule consistent weekly study time.",
            ],
            [
              "Working professionals",
              "Develop missing skills alongside your existing responsibilities.",
              "Identify a gap, practice it through a module and apply it to a personal or work-related project.",
            ],
          ].map(([title, description, advice]) => (
            <StaggerItem key={title} className="h-full">
              <article className="h-full rounded-2xl border border-line p-6 sm:p-7 bg-white">
                <h3 className="text-lg font-bold">{title}</h3>

                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {description}
                </p>

                <div className="mt-5 p-4 rounded-xl bg-sage">
                  <p className="text-xs font-bold text-brand">
                    Suggested first step
                  </p>

                  <p className="text-sm mt-2 leading-relaxed">{advice}</p>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* WEEKLY LEARNING STRATEGY */}

      <Reveal className="mt-20 sm:mt-24 rounded-2xl border border-line p-6 sm:p-10">
        <div className="grid lg:grid-cols-[.85fr_1.15fr] gap-7 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">
              Make every study session count.
            </h2>

            <p className="mt-4 text-muted text-sm leading-relaxed">
              Rather than spending all your time watching tutorials, divide an
              eight-hour study week between learning, building and reviewing.
              Adjust the balance as your skills grow.
            </p>
          </div>

          <div className="space-y-4">
            {[
              ["Learn concepts", 3, "bg-brand"],
              ["Practice and build", 3, "bg-[#429882]"],
              ["Test and revise", 2, "bg-mint"],
            ].map(([label, time, color]) => (
              <div key={label}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-bold">{label}</span>

                  <span className="text-muted">{time} hrs</span>
                </div>

                <div className="h-2.5 bg-sage rounded-full overflow-hidden">
                  <motion.div
                    className={"h-full rounded-full " + color}
                    initial={reduce ? false : { width: 0 }}
                    whileInView={{
                      width: (time / 8) * 100 + "%",
                    }}
                    viewport={{ once: true }}
                    transition={{
                      duration: reduce ? 0 : 0.7,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* FREQUENTLY ASKED QUESTIONS */}

      <section className="mt-20 sm:mt-24 grid lg:grid-cols-[.75fr_1.25fr] gap-7 lg:gap-14">
        <Reveal>
          <Heading title="Frequently asked questions">
            Everything you need to know before beginning your learning journey.
          </Heading>

          <Link
            to="/resources"
            className="inline-flex gap-2 items-center font-bold text-brand text-sm hover:underline"
          >
            Browse learning resources
            <ArrowUpRight size={16} />
          </Link>
        </Reveal>

        <div className="space-y-3">
          {faqs.map(([question, answer], index) => {
            const isOpen = openFaq === index;

            return (
              <Reveal key={question}>
                <div
                  className={`overflow-hidden rounded-xl border bg-white transition-colors duration-300 ${
                    isOpen ? "border-mint" : "border-line hover:border-brand/30"
                  }`}
                >
                  <button
                    id={`${faqId}-question-${index}`}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${faqId}-answer-${index}`}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-5 text-left"
                  >
                    <span
                      className={`font-bold text-sm sm:text-base transition-colors duration-300 ${
                        isOpen ? "text-brand" : "text-ink"
                      }`}
                    >
                      {question}
                    </span>

                    <motion.span
                      animate={{
                        rotate: isOpen ? 180 : 0,
                      }}
                      transition={{
                        duration: reduce ? 0 : 0.3,
                        ease: "easeInOut",
                      }}
                      className="shrink-0 text-brand"
                    >
                      <ChevronDown size={19} />
                    </motion.span>
                  </button>

                  <motion.div
                    id={`${faqId}-answer-${index}`}
                    aria-labelledby={`${faqId}-question-${index}`}
                    aria-hidden={!isOpen}
                    initial={false}
                    animate={{
                      height: isOpen ? "auto" : 0,
                      opacity: isOpen ? 1 : 0,
                    }}
                    transition={{
                      duration: reduce ? 0 : 0.4,
                      ease: [0.25, 0.8, 0.25, 1],
                    }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-line px-5 py-5 text-sm leading-relaxed text-muted">
                      {answer}
                    </div>
                  </motion.div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}

      <Reveal className="mt-20 sm:mt-24">
        <section className="bg-brand rounded-3xl p-8 sm:p-12 text-center text-white">
          <h2 className="text-3xl sm:text-4xl font-bold">
            Take the first step.
          </h2>

          <p className="mt-4 max-w-xl mx-auto leading-relaxed text-white/85">
            Choose a direction, set a realistic goal and start building your
            skills one step at a time.
          </p>

          <Link
            to="/onboarding"
            className="mt-6 inline-flex items-center justify-center gap-3 rounded-lg bg-white text-brand px-6 py-3 font-bold hover:bg-sage transition-colors"
          >
            Find my career path
            <ArrowRight size={18} />
          </Link>
        </section>
      </Reveal>
    </div>
  );
}
export function Info({ kind }) {
  const { notify } = useApp(),
    [feedback, setFeedback] = useState("");
  const title =
    kind === "privacy"
      ? "Privacy information"
      : kind === "terms"
        ? "Terms of use"
        : "Feedback and support";
  return (
    <div className={container + " max-w-[820px] py-14 min-h-[65vh]"}>
      <Heading title={title} />
      {kind === "privacy" ? (
        <div className="space-y-4 text-sm text-muted leading-relaxed">
          <p>
            When connected to the backend, Skillvaya stores your name, email,
            hashed password, learning roadmap and related user data in the
            configured database. Authenticated access is required for private
            records.
          </p>
          <p>
            The optional demo stores data only in your browser. Account data
            export and deletion are available in Settings. This is a project
            implementation notice, not a finalized legal policy.
          </p>
        </div>
      ) : kind === "terms" ? (
        <div className="space-y-4 text-sm text-muted leading-relaxed">
          <p>
            Skillvaya provides educational guidance, estimates and learning
            materials. It does not guarantee hiring, formal certification or job
            readiness.
          </p>
          <p>
            External resources belong to their respective providers. Review this
            notice before public launch.
          </p>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const url = URL.createObjectURL(
                new Blob([feedback], { type: "text/plain" }),
              ),
              a = document.createElement("a");
            a.href = url;
            a.download = "skillvaya-feedback.txt";
            a.click();
            URL.revokeObjectURL(url);
            notify("Feedback file downloaded.");
          }}
        >
          <p className="text-sm text-muted mb-4">
            This form downloads feedback locally; it does not send an email.
          </p>
          <textarea
            required
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className={field + " min-h-40"}
            placeholder="What should Skillvaya improve?"
          />
          <Btn type="submit" className="mt-4">
            Download feedback
          </Btn>
        </form>
      )}
    </div>
  );
}
