import FooterTrail from "./FooterTrail";
import { useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  Navigate,
} from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronRight,
  Code2,
  Server,
  ChartNoAxesCombined,
  PenTool,
  Compass,
  Route,
  Clock,
  Cloud,
  Shield,
  Database,
  Brain,
  Terminal,
  Gamepad2,
  Smartphone,
  ClipboardList,
  BookOpen,
  Activity,
  Network,
  Accessibility,
  Cpu,
  Headphones,
  Search,
  Menu,
  X,
  LayoutDashboard,
  FolderKanban,
  Settings,
  LogOut,
  Plus,
  Map,
  Layers,
} from "lucide-react";
import { useApp } from "../state";
import { duration, ROLES } from "../catalog";
import { ReadingProgress, PageTransition } from "./Motion";
export const container = "mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12";
export const field =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink placeholder:text-[#85938d] focus:border-brand focus:outline-none focus:ring-2 focus:ring-mint/35";
export const primary =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 font-bold text-sm text-white transition-all hover:bg-brand-dark active:scale-[.98] disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-brand";
export const secondary =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-white px-5 py-3 font-bold text-sm text-brand transition-all hover:border-brand hover:bg-sage active:scale-[.98] disabled:opacity-45 disabled:pointer-events-none";
export const panel = "rounded-2xl border border-line bg-white p-5 sm:p-7";
const icons = {
  code: Code2,
  server: Server,
  chart: ChartNoAxesCombined,
  pen: PenTool,
  phone: Smartphone,
  game: Gamepad2,
  database: Database,
  brain: Brain,
  cloud: Cloud,
  terminal: Terminal,
  activity: Activity,
  shield: Shield,
  check: CheckCircle2,
  network: Network,
  compass: Compass,
  clipboard: ClipboardList,
  access: Accessibility,
  book: BookOpen,
  cpu: Cpu,
  headset: Headphones,
};
export const iconFor = (role) => icons[role?.icon] || Compass;
export function Brand() {
  return (
    <Link
      to="/"
      aria-label="Skillvaya home"
      className="inline-flex items-center shrink-0 h-[66px] w-[168px] overflow-hidden"
    >
      <img
        src="/brand/skillvaya-logo.png"
        alt="Skillvaya — Learn with direction"
        className="h-auto w-[184px] max-w-none -ml-2"
      />
    </Link>
  );
}
export function Btn({
  to,
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  const style =
    (variant === "secondary" ? secondary : primary) + " " + className;
  return to ? (
    <Link to={to} className={style} {...props}>
      {children}
    </Link>
  ) : (
    <button type="button" className={style} {...props}>
      {children}
    </button>
  );
}
export function Heading({ eyebrow, title, children, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl">
        {eyebrow && (
          <p className="text-sm text-brand font-bold mb-2">{eyebrow}</p>
        )}
        <h2 className="text-2xl sm:text-3xl lg:text-[2.1rem] font-bold leading-[1.25] tracking-[-.035em] text-ink">
          {title}
        </h2>
        {children && (
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted">
            {children}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
export function Empty({
  title = "Nothing here yet",
  description,
  action = "Explore careers",
  to = "/explore",
}) {
  return (
    <div className="py-12 px-4 rounded-2xl border border-dashed border-line text-center bg-canvas">
      <Compass className="mx-auto text-brand mb-4" size={32} />
      <h2 className="font-bold text-xl">{title}</h2>
      {description && (
        <p className="text-muted mt-2 mb-5 text-sm">{description}</p>
      )}
      <Btn to={to}>
        {action}
        <ArrowRight size={16} />
      </Btn>
    </div>
  );
}
export function SearchBox({
  value,
  onChange,
  placeholder = "Search careers, tools or skills…",
}) {
  return (
    <div className="relative">
      <Search
        size={19}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
      />
      <input
        className={field + " pl-11 pr-10"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {value && (
        <button
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-brand"
          onClick={() => onChange("")}
          aria-label="Clear search"
        >
          <X size={19} />
        </button>
      )}
    </div>
  );
}
const publicLinks = [
  ["/explore", "Explore careers"],
  ["/resources", "Learning resources"],
  ["/about", "How it works"],
];
export function Header() {
  const [menu, setMenu] = useState(false);
  const { state } = useApp();
  const location = useLocation();
  const reduce = useReducedMotion();
  return (
    <>
      <ReadingProgress />
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-line/80 z-40">
        <div
          className={
            container + " flex items-center justify-between h-[76px] gap-4"
          }
        >
          <Brand />
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-7 text-sm text-muted"          >
            {publicLinks.map(([href, label]) => (
              <NavLink
                key={href}
                to={href}
                className={({ isActive }) =>
                  "relative py-3 font-bold hover:text-brand " +
                  (isActive ? "text-brand" : "")
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden sm:flex items-center gap-3">
            {state.profile ? (
              <Btn to="/app">
                My workspace <ArrowUpRight size={16} />
              </Btn>
            ) : (
              <>
                <Link
                  className="py-3 px-2 text-sm font-bold text-brand hover:underline"
                  to="/login"
                >
                  Sign in
                </Link>
                <Btn to="/onboarding">
                  Find my path <ArrowUpRight size={16} />
                </Btn>
              </>
            )}
          </div>
          <button
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            onClick={() => setMenu((x) => !x)}
            className="lg:hidden p-2 rounded-lg hover:bg-sage"
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        <AnimatePresence>
          {menu && (
            <motion.nav
              key={location.pathname}
              initial={reduce ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden border-t border-line bg-white"
            >
              <div className={container + " flex flex-col gap-3 py-5"}>
                {publicLinks.map(([href, label]) => (
                  <NavLink
                    key={href}
                    to={href}
                    onClick={() => setMenu(false)}
                    className="py-2 text-sm font-bold"
                  >
                    {label}
                  </NavLink>
                ))}
                <Btn className="sm:hidden"
                  to={state.profile ? "/app" : "/login"}
                  onClick={() => setMenu(false)}
                >
                  {state.profile ? "My workspace" : "Sign in"}
                </Btn>
                <Btn className="sm:hidden"
                  to="/onboarding"
                  variant="secondary"
                  onClick={() => setMenu(false)}
                >
                  Find my path
                </Btn>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
export function Footer() {
  const reduce = useReducedMotion();

  const [selectedRole, setSelectedRole] =
    useState("frontend");

  const role =
    ROLES.find((item) => item.id === selectedRole) ||
    ROLES[0];

  const groups = [
    {
      title: "Explore",
      links: [
        ["Career paths", "/explore"],
        ["Learning resources", "/resources"],
        ["Build a roadmap", "/onboarding"],
      ],
    },
    {
      title: "Skillvaya",
      links: [
        ["How it works", "/about"],
        ["My workspace", "/app"],
        ["Feedback", "/contact"],
      ],
    },
    {
      title: "Information",
      links: [
        ["Privacy policy", "/privacy"],
        ["Terms of use", "/terms"],
      ],
    },
  ];

  const reveal = {
    initial: reduce
      ? false
      : {
          opacity: 0,
          y: 18,
        },

    whileInView: {
      opacity: 1,
      y: 0,
    },

    viewport: {
      once: true,
      amount: 0.08,
    },
  };

  const scrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: reduce ? "instant" : "smooth",
    });
  };

  return (
    <footer className="relative overflow-hidden border-t border-line bg-canvas">
      <FooterTrail reduce={reduce} />

      <div className={container + " pt-10 sm:pt-14"}>

        {/* INTERACTIVE CAREER SECTION */}

        <motion.div
          {...reveal}
          transition={{
            duration: reduce ? 0 : 0.6,
          }}
          className="relative overflow-hidden rounded-3xl border border-line bg-[#e9f5ef] p-6 sm:p-9 lg:p-11"
        >

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-brand/10"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full border border-brand/10"
          />

          <div className="relative grid lg:grid-cols-[1fr_1fr] items-center gap-8">

            <div>

              <h2 className="font-bold text-2xl sm:text-3xl tracking-tight leading-tight">

                Your next step

                <span className="block font-script text-brand text-4xl sm:text-5xl mt-1">
                  starts here.
                </span>

              </h2>

              <p className="mt-4 max-w-md text-sm text-muted leading-relaxed">
                Not sure where to start? Choose a career and preview
                its learning modules before creating your roadmap.
              </p>

              <Link
                to="/explore"
                className="group mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline"
              >
                Explore all {ROLES.length} careers

                <ArrowRight
                  size={17}
                  className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                />

              </Link>

            </div>

            {/* CAREER SELECTOR */}

            <div className="bg-white rounded-2xl border border-line p-5 sm:p-6 shadow-soft">

              <label
                htmlFor="footer-career"
                className="block text-sm font-bold mb-2"
              >
                What would you like to learn?
              </label>

              <select
                id="footer-career"
                value={selectedRole}
                onChange={(e) =>
                  setSelectedRole(e.target.value)
                }
                className={field}
              >

                {ROLES.map((item) => (
                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.name}
                  </option>
                ))}

              </select>

              {/* DYNAMIC CAREER INFORMATION */}

              <div
                aria-live="polite"
                aria-atomic="true"
                className="mt-4"
              >

                <AnimatePresence
                  mode="wait"
                  initial={false}
                >

                  <motion.div
                    key={role.id}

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
                  >

                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">

                      <span className="inline-flex items-center gap-2">

                        <Layers
                          size={16}
                          className="text-brand"
                        />

                        {role.modules.length} modules

                      </span>

                      <span className="inline-flex items-center gap-2">

                        <Clock
                          size={16}
                          className="text-brand"
                        />

                        {duration(role)} estimated hours

                      </span>

                    </div>

                    <p className="mt-3 text-xs text-muted">

                      First module:{" "}

                      <span className="font-bold text-ink">
                        {role.modules[0]?.name ||
                          "View roadmap"}
                      </span>

                    </p>

                  </motion.div>

                </AnimatePresence>

              </div>

              <div className="mt-5 flex flex-wrap gap-2">

                <Btn to={"/roadmaps/" + role.id}>
                  View roadmap

                  <ArrowRight size={16} />
                </Btn>

                <Btn
                  to={
                    "/onboarding?role=" +
                    encodeURIComponent(role.id)
                  }
                  variant="secondary"
                >
                  Start learning
                </Btn>

              </div>

            </div>

          </div>

        </motion.div>

        {/* MAIN FOOTER */}

        <div className="grid gap-9 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">

          {/* BRAND INFORMATION */}

          <motion.div
            {...reveal}
            transition={{
              duration: reduce ? 0 : 0.5,
            }}
          >

            <Brand />

            <p className="mt-3 max-w-xs text-sm text-muted leading-relaxed">
              Find your direction, learn practical skills and build
              something meaningful at your own pace.
            </p>

            <Link
              to="/contact"
              className="group mt-5 inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-xs font-bold text-brand hover:border-brand transition-colors"
            >

              <Headphones size={16} />

              Help and feedback

              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
              />

            </Link>

          </motion.div>

          {/* ANIMATED NAVIGATION GROUPS */}

          {groups.map((group, index) => (

            <motion.nav
              key={group.title}
              aria-label={
                "Footer " + group.title
              }
              {...reveal}

              transition={{
                duration: reduce ? 0 : 0.5,
                delay: reduce ? 0 : index * 0.08,
              }}
            >

              <h3 className="font-bold mb-4 text-ink">
                {group.title}
              </h3>

              <ul className="space-y-3">

                {group.links.map(([label, path]) => (

                  <li key={path}>

                    <Link
                      to={path}
                      className="group inline-flex items-center gap-1.5 text-sm text-muted hover:text-brand transition-colors"
                    >

                      <span className="relative pb-0.5">

                        {label}

                        <span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-brand transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />

                      </span>

                      <ArrowRight
                        size={14}
                        aria-hidden="true"
                        className="-translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none"
                      />

                    </Link>

                  </li>

                ))}

              </ul>

            </motion.nav>

          ))}

        </div>

        {/* COPYRIGHT AND BACK TO TOP */}

        <div className="flex flex-col gap-4 border-t border-line py-6 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs text-muted">

            © {new Date().getFullYear()} Skillvaya.
            All rights reserved.

          </p>

          <span className="font-script text-brand text-2xl">
            Learn with direction.
          </span>

          <motion.button
            type="button"

            whileHover={
              reduce
                ? undefined
                : { y: -3 }
            }

            whileTap={
              reduce
                ? undefined
                : { scale: 0.97 }
            }

            onClick={scrollTop}

            className="group self-start sm:self-auto inline-flex items-center gap-3 text-sm font-bold text-brand"
          >

            Back to top

            <span className="grid place-items-center w-10 h-10 rounded-full bg-white border border-brand/20 group-hover:bg-brand group-hover:text-white transition-colors duration-300">

              <ArrowRight
                size={17}
                className="-rotate-90"
              />

            </span>

          </motion.button>

        </div>

      </div>

    </footer>
  );
}
export function PublicLayout() {
  const location = useLocation();
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
        <PageTransition identity={location.pathname}>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
    </>
  );
}
export function RoleCard({ role, compare, compareDisabled, onCompare }) {
  const Icon = iconFor(role);
  return (
    <motion.article
      layout="position"
      whileHover={{ y: -4 }}
      className="group relative flex flex-col h-full min-w-0 rounded-[18px] border border-line bg-white p-5 sm:p-6 transition-shadow duration-300 hover:shadow-soft hover:border-brand/35"
    >
      <div className="flex justify-between items-start gap-3 mb-5">
        <div className="flex items-center gap-2 text-brand">
          <Icon size={23} strokeWidth={1.65} />
          <span className="text-[11px] text-muted leading-tight">
            {role.category}
          </span>
        </div>
        {onCompare && (
          <button
            aria-pressed={compare}
            disabled={compareDisabled}
            title={
              compareDisabled
                ? "Remove a selected path before adding another"
                : undefined
            }
            onClick={() => onCompare(role.id)}
            className={
              "inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs disabled:opacity-35 " +
              (compare
                ? "bg-sage text-brand font-bold"
                : "text-muted hover:text-brand hover:bg-canvas")
            }
          >
            {compare ? <Check size={15} /> : <Plus size={15} />} Compare
          </button>
        )}
      </div>
      <Link
        to={"/roadmaps/" + role.id}
        className="focus-visible:ring-2 focus-visible:ring-brand/30 rounded"
      >
        <h3 className="text-[1.08rem] font-bold leading-tight tracking-[-.02em] group-hover:text-brand">
          {role.name}
        </h3>
        <p className="mt-3 text-sm text-muted leading-relaxed">
          {role.description}
        </p>
      </Link>
      <div className="mt-auto pt-5">
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted mb-4">
          <span className="inline-flex items-center gap-1.5">
            <Layers size={15} />
            {role.modules.length} modules
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock size={15} />
            {duration(role)} hrs
          </span>
        </div>
        <Link
          to={"/roadmaps/" + role.id}
          className="border-t border-line pt-4 flex items-center justify-between text-brand text-sm font-bold"
        >
          View roadmap
          <ArrowUpRight
            size={18}
            className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </Link>
      </div>
    </motion.article>
  );
}
export function ResourceCard({ role, moduleId }) {
  const { state, toggleBookmark, live } = useApp(),
    nav = useNavigate(),
    location = useLocation();
  const m = role.modules.find((m) => m.id === moduleId);
  if (!m) return null;
  const k = role.id + ":" + m.id,
    saved = state.bookmarks.includes(k),
    source = new URL(m.url).hostname.replace(/^www\./, "");
  return (
    <motion.article
      layout="position"
      whileHover={{ y: -3 }}
      className="group flex h-full flex-col rounded-xl border border-line bg-white p-5 sm:p-6 hover:border-brand/35 hover:shadow-soft transition-shadow"
    >
      <div className="flex justify-between items-center gap-2 mb-5">
        <span className="break-all text-xs text-muted">{source}</span>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? "Remove bookmark" : "Save resource"}
          onClick={() =>
            live && !state.profile
              ? nav(
                  "/login?next=" +
                    encodeURIComponent(location.pathname + location.search),
                )
              : toggleBookmark(k)
          }
          className={
            "flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs shrink-0 transition-colors hover:bg-sage " +
            (saved ? "text-brand bg-sage" : "text-muted")
          }
        >
          <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
          {saved ? "Saved" : "Save"}
        </button>
      </div>
      <span className="text-xs text-brand">{role.name}</span>
      <h3 className="text-base font-bold my-2">{m.resource}</h3>
      <p className="text-sm text-muted leading-relaxed flex-1">
        {m.name} — {m.objective}
      </p>
      <a
        href={m.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between border-t border-line mt-5 pt-4 text-sm font-bold text-brand"
      >
        Open resource{" "}
        <ArrowUpRight
          size={17}
          className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </a>
    </motion.article>
  );
}
const navLinks = [
  ["/app", "Overview", LayoutDashboard],
  ["/app/roadmap", "My roadmap", Route],
  ["/app/projects", "Projects", FolderKanban],
  ["/app/progress", "Progress", Activity],
  ["/app/resources", "Resources", BookOpen],
  ["/app/bookmarks", "Saved resources", Bookmark],
  ["/app/settings", "Settings", Settings],
];
export function AppLayout() {
  const [open, setOpen] = useState(false);
  const { state, live, loading, logout } = useApp();
  const loc = useLocation(),
    nav = useNavigate();
  if (loading)
    return (
      <div className="grid place-items-center min-h-screen text-muted">
        Loading your workspace…
      </div>
    );
  if (live && !state.profile)
    return (
      <Navigate
        to={"/login?next=" + encodeURIComponent(loc.pathname)}
        replace
      />
    );
  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[245px_minmax(0,1fr)]">
      <aside
        className={
          "fixed inset-y-0 left-0 z-50 w-[245px] flex-col overflow-y-auto bg-white border-r border-line px-4 py-2 lg:sticky lg:top-0 lg:h-screen lg:flex " +
          (open ? "flex" : "hidden")
        }
      >
        <Brand />
        <p className="mt-8 mb-3 text-[11px] text-muted px-3">
          Your learning space
        </p>
        <nav className="grid gap-1">
          {navLinks.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/app"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                "flex gap-3 items-center py-3 px-3 rounded-lg text-sm " +
                (isActive
                  ? "bg-sage text-brand font-bold"
                  : "text-muted hover:bg-canvas hover:text-brand")
              }
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto border-t border-line pt-4 pb-6 grid gap-1">
          <Link
            to="/explore"
            className="px-3 py-3 flex gap-3 text-sm text-muted hover:text-brand"
          >
            <Compass size={18} />
            Explore paths
          </Link>
          <button
            className="px-3 py-3 flex gap-3 text-sm text-muted hover:text-brand"
            onClick={() => {
              logout();
              nav("/");
            }}
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>
      {open && (
        <button
          onClick={() => setOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden fixed inset-0 bg-black/35 z-40"
        />
      )}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-line flex h-[70px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-sage"
              aria-label="Open navigation"
              onClick={() => setOpen(true)}
            >
              <Menu size={22} />
            </button>
            <span className="font-bold text-sm text-brand">My workspace</span>
          </div>
          <div className="flex items-center gap-3">
            {!live && <span className="text-xs text-muted">Local demo</span>}
            <span className="hidden sm:inline text-xs text-muted">
              {state.profile?.name || "Learner"}
            </span>
            <div className="grid place-items-center w-10 h-10 rounded-full bg-sage font-bold text-brand">
              {(state.profile?.name || "L").slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto max-w-[1450px] p-5 sm:p-8 lg:p-10"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
