import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Check,
  Compass,
  BookOpen,
  Target,
  LockKeyhole,
  CheckCircle2,
} from "lucide-react";
import { useApp, errorText } from "../state";
import { Brand, Btn, field } from "../components/Shared";
import { totals } from "../catalog";
const rows = [
  {
    icon: Compass,
    title: "Find your direction",
    desc: "A career goal that matches your interests.",
  },
  {
    icon: BookOpen,
    title: "Follow your learning path",
    desc: "Skills, resources and practical exercises.",
  },
  {
    icon: Target,
    title: "Make your progress tangible",
    desc: "Save your milestones and build projects.",
  },
];

export default function Auth({ register = false }) {
  const { login, live, state } = useApp(),
    nav = useNavigate(),
    [params] = useSearchParams(),
    reduce = useReducedMotion();
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const requested = params.get("next");
  const next =
    requested?.startsWith("/") && !requested.startsWith("//")
      ? requested
      : "/app";
  const strength = [
    password.length >= 8,
    /[A-Z]/.test(password) && /[a-z]/.test(password),
    /\d/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ].filter(Boolean).length;
  const switchPath =
    (register ? "/login" : "/signup") +
    (requested ? "?next=" + encodeURIComponent(requested) : "");
  if (state.profile && live) return <Navigate to={next} replace />;
  async function submit(e) {
    e.preventDefault();
    setError("");
    if (live && register && confirm !== password) {
      setError("Your passwords do not match.");
      return;
    }
    if (
      live &&
      register &&
      (new TextEncoder().encode(password).length < 8 ||
        new TextEncoder().encode(password).length > 72)
    ) {
      setError("Use a password between 8 and 72 bytes.");
      return;
    }
    setBusy(true);
    try {
      await login(name, email.trim(), password, register);
      nav(next, { replace: true });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[.94fr_1.06fr]">
      <aside className={"hidden lg:flex flex-col relative isolate overflow-hidden bg-brand-dark text-white px-10 xl:px-16 py-10 min-h-screen " + (register ? "lg:sticky lg:top-0 lg:h-screen lg:self-start lg:overflow-y-auto" : "")}>
        <img
          src="/images/learning-journey.png"
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-[.16] -z-10"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-dark/20 via-brand-dark/85 to-brand-dark" />
        <Link
          to="/"
          className="flex items-center gap-2 text-xs text-[#cfe6db] hover:text-white"
        >
          <ArrowLeft size={16} /> Back to Skillvaya
        </Link>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="my-auto max-w-[520px]"
        >
          <p className="text-[#b7e3cd] text-sm mb-5">
            Your personal learning space
          </p>
          <h1 className="font-bold text-[clamp(2.3rem,3.8vw,3.45rem)] tracking-[-.045em] leading-[1.14]">
            Your next chapter{" "}
            <span className="block font-script text-[#ace6c7] leading-none text-[1.28em] tracking-normal mt-2">
              starts here.
            </span>
          </h1>
          <p className="mt-5 text-sm text-white/75 leading-relaxed max-w-sm">
            Explore {totals.roles} paths, choose what fits, and keep every
            learning milestone in one place.
          </p>
          <div className="relative mt-9 space-y-4">
            <div className="absolute left-5 top-5 bottom-5 w-px bg-white/20" />
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: reduce ? 0 : 1.2 }}
              className="absolute origin-top left-5 top-5 bottom-5 w-px bg-mint"
            />
            {rows.map(({ icon: Icon, title, desc }, i) => (
              <motion.div
                key={title}
                initial={reduce ? false : { opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: reduce ? 0 : 0.12 + i * 0.12,
                  duration: 0.4,
                }}
                className="relative flex items-center gap-4"
              >
                <div className="w-10 h-10 shrink-0 rounded-full grid place-items-center bg-[#1c6459] border border-[#78cbb0]">
                  <Icon size={20} strokeWidth={1.65} />
                </div>
                <div>
                  <h2 className="font-bold text-sm">{title}</h2>
                  <p className="text-xs text-white/65 leading-relaxed mt-1">
                    {desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
        <p className="mt-10 text-white/70 text-xs">Learn with direction.</p>
      </aside>
      <main
        id="main"
        className="relative flex flex-col min-h-screen p-5 sm:p-9 lg:px-12 xl:px-[84px]"
      >
        <div className="flex items-center justify-between gap-4">
          <Brand />
          <Link
            to="/explore"
            className="text-sm font-bold text-brand inline-flex items-center gap-1.5 hover:underline"
          >
            Explore careers <ArrowRight size={15} />
          </Link>
        </div>
        <div className="flex-1 flex items-center justify-center py-8">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="w-full max-w-[440px]"
          >
            <p className="text-sm text-brand font-bold mb-2">
              {register ? "Begin your journey" : "Good to see you again"}
            </p>
            <h1 className="text-3xl sm:text-[2.25rem] leading-tight font-bold tracking-[-.045em]">
              {register ? "Make learning yours." : "Welcome back."}
            </h1>
            <p className="text-muted text-sm leading-relaxed mt-3">
              {live
                ? register
                  ? "Create your account to save a roadmap and start learning."
                  : "Pick up from where you left off. Your roadmap is waiting."
                : "Try the optional browser-only preview."}
            </p>
            {live && (
              <div className="mt-6 rounded-xl bg-canvas border border-line p-1.5 grid grid-cols-2 relative">
                {["Sign in", "Create account"].map((label, i) => (
                  <Link
                    key={label}
                    to={
                      (i ? "/signup" : "/login") +
                      (requested
                        ? "?next=" + encodeURIComponent(requested)
                        : "")
                    }
                    className={
                      "relative text-center p-3 rounded-lg text-xs font-bold " +
                      ((i === 1) === register
                        ? "bg-white shadow-sm text-brand"
                        : "text-muted hover:text-brand")
                    }
                  >
                    {label}
                  </Link>
                ))}
              </div>
            )}
            {!live && (
              <p className="mt-5 rounded-xl bg-sage p-4 text-xs text-brand">
                Demo mode uses browser storage. No password or email is
                collected.
              </p>
            )}
            <form onSubmit={submit} className="mt-6 space-y-4">
              {(register || !live) && (
                <div>
                  <label
                    className="text-sm font-bold block mb-2"
                    htmlFor="name"
                  >
                    Full name
                  </label>
                  <input
                    id="name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    maxLength={80}
                    placeholder="Your name"
                    className={field}
                  />
                </div>
              )}
              {live && (
                <>
                  <div>
                    <label
                      className="text-sm font-bold block mb-2"
                      htmlFor="email"
                    >
                      Email address
                    </label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={field}
                    />
                  </div>
                  <div>
                    <label
                      className="text-sm font-bold block mb-2"
                      htmlFor="password"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        autoComplete={
                          register ? "new-password" : "current-password"
                        }
                        type={show ? "text" : "password"}
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={
                          register ? "Create a password" : "Enter your password"
                        }
                        className={field + " pr-12"}
                      />
                      <button
                        type="button"
                        aria-label={show ? "Hide password" : "Show password"}
                        onClick={() => setShow((x) => !x)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted p-1 hover:text-brand"
                      >
                        {show ? <EyeOff size={19} /> : <Eye size={19} />}
                      </button>
                    </div>
                    {register && (
                      <div className="mt-3">
                        <div className="flex gap-1.5">
                          {Array.from({ length: 4 }, (_, i) => (
                            <motion.div
                              key={i}
                              animate={{
                                backgroundColor:
                                  i < strength ? "#70cba8" : "#e4eae6",
                              }}
                              className="h-1 rounded-full flex-1"
                            />
                          ))}
                        </div>
                        <div className="text-[11px] text-muted mt-2 flex justify-between">
                          <span>At least eight characters</span>
                          <span>
                            {password
                              ? [
                                  "Too short",
                                  "Basic",
                                  "Moderate",
                                  "Good",
                                  "Stronger",
                                ][strength]
                              : ""}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                  {register && (
                    <div>
                      <label
                        className="text-sm font-bold block mb-2"
                        htmlFor="confirm"
                      >
                        Confirm password
                      </label>
                      <input
                        id="confirm"
                        autoComplete="new-password"
                        type={show ? "text" : "password"}
                        required
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        placeholder="Re-enter password"
                        className={field}
                      />
                      {confirm && (
                        <p
                          className={
                            "text-xs mt-2 flex gap-1.5 " +
                            (confirm === password
                              ? "text-brand"
                              : "text-red-700")
                          }
                        >
                          {confirm === password ? (
                            <>
                              <Check size={15} /> Passwords match
                            </>
                          ) : (
                            "Passwords do not match"
                          )}
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    role="alert"
                    className="text-sm border border-red-200 bg-red-50 text-red-700 p-3 rounded-lg"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>
              <Btn
                type="submit"
                disabled={busy}
                className="w-full min-h-[50px] mt-1"
              >
                {busy
                  ? "Please wait…"
                  : live
                    ? register
                      ? "Create my account"
                      : "Continue to my workspace"
                    : "Continue in demo"}
                <ArrowRight size={18} />
              </Btn>
            </form>
            {live && (
              <p className="text-center text-xs sm:text-sm text-muted mt-5">
                {register ? "Already have an account?" : "New to Skillvaya?"}{" "}
                <Link
                  className="text-brand font-bold hover:underline"
                  to={switchPath}
                >
                  {register ? "Sign in" : "Create your account"}
                </Link>
              </p>
            )}
            {register && live && (
              <p className="mt-5 text-xs text-muted leading-relaxed text-center">
                By creating an account, you acknowledge the{" "}
                <Link to="/privacy" className="underline">
                  privacy information
                </Link>{" "}
                and{" "}
                <Link to="/terms" className="underline">
                  terms of use
                </Link>
                .
              </p>
            )}
            <div className="flex items-center justify-center gap-2 text-[11px] text-muted border-t border-line mt-7 pt-5">
              <LockKeyhole size={14} className="text-brand" />
              {live
                ? "Passwords are hashed on the server."
                : "Your demo data stays in this browser."}
            </div>
          </motion.div>
        </div>
        <div className="flex justify-between gap-4 text-xs text-muted">
          <Link to="/" className="hover:text-brand flex items-center gap-1">
            <ArrowLeft size={14} /> Back to home
          </Link>
          <span>Skillvaya · {new Date().getFullYear()}</span>
        </div>
      </main>
    </div>
  );
}
