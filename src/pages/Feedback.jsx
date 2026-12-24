import { useState } from "react";
import { Link } from "react-router-dom";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  ArrowRight,
  CheckCircle2,
  Star,
  MessageSquare,
  BookOpen,
  Compass,
} from "lucide-react";

import { api, errorText } from "../state";

import {
  Btn,
  container,
  field,
  panel,
} from "../components/Shared";

import { Reveal } from "../components/Motion";

const categories = [
  "Learning content",
  "Career roadmaps",
  "Practice and tests",
  "Technical issue",
  "Feature suggestion",
  "Other",
];

export default function Feedback() {
  const reduce = useReducedMotion();

  const [category, setCategory] = useState("");
  const [rating, setRating] = useState(0);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");

    if (message.trim().length < 10) {
      setError(
        "Please add a few more details (at least 10 characters)."
      );
      return;
    }

    setBusy(true);

    try {
      await api.post("/feedback", {
        category,
        rating: rating || null,
        email: email.trim(),
        message: message.trim(),
      });

      setSuccess(true);

    } catch (err) {
      setError(errorText(err));

    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setCategory("");
    setRating(0);
    setEmail("");
    setMessage("");
    setError("");
    setSuccess(false);
  }

  return (
    <div
      className={
        container + " py-12 sm:py-20 min-h-[65vh]"
      }
    >

      <div className="grid lg:grid-cols-[.85fr_1.15fr] gap-10 lg:gap-16 items-start">

        {/* LEFT SIDE */}

        <Reveal>

          <h1 className="font-bold text-3xl sm:text-5xl leading-tight tracking-tight">

            Help us make

            <span className="block font-script text-brand text-[1.15em] tracking-normal">
              learning better.
            </span>

          </h1>

          <p className="mt-5 text-muted leading-relaxed">
            Found a confusing lesson, a missing topic or
            something that is not working? Tell us about
            your experience.
          </p>

          <div className="mt-8 space-y-6">

            {[
              [
                MessageSquare,
                "Share useful feedback",
                "Mention the career, module or page you were using and what could be improved.",
              ],
              [
                BookOpen,
                "Suggest learning content",
                "Tell us which skills, examples or practice problems should be added.",
              ],
              [
                Compass,
                "Need help getting started?",
                "Visit How it works to understand the learning journey and roadmap setup.",
              ],
            ].map(([Icon, title, description]) => (

              <div
                key={title}
                className="flex items-start gap-4"
              >

                <span className="shrink-0 rounded-xl bg-sage w-11 h-11 grid place-items-center text-brand">

                  <Icon
                    size={21}
                    strokeWidth={1.7}
                  />

                </span>

                <div>

                  <h2 className="font-bold text-sm">
                    {title}
                  </h2>

                  <p className="mt-1.5 text-sm text-muted leading-relaxed">
                    {description}
                  </p>

                </div>

              </div>

            ))}

          </div>

          <div className="mt-8 flex flex-wrap gap-4">

            <Link
              to="/about"
              className="text-sm font-bold text-brand hover:underline"
            >
              How it works →
            </Link>

            <Link
              to="/resources"
              className="text-sm font-bold text-brand hover:underline"
            >
              Learning resources →
            </Link>

          </div>

        </Reveal>

        {/* RIGHT SIDE */}

        <Reveal delay={0.1}>

          <div className={panel + " shadow-soft"}>

            <AnimatePresence
              mode="wait"
              initial={false}
            >

              {success ? (

                /* SUCCESS ANIMATION */

                <motion.div
                  key="success"

                  initial={
                    reduce
                      ? false
                      : {
                          opacity: 0,
                          scale: 0.97,
                        }
                  }

                  animate={{
                    opacity: 1,
                    scale: 1,
                  }}

                  transition={{
                    duration: reduce ? 0 : 0.3,
                  }}

                  className="py-14 text-center"
                  role="status"
                >

                  <div className="w-20 h-20 mx-auto rounded-full bg-sage grid place-items-center text-brand">

                    <CheckCircle2
                      size={42}
                      strokeWidth={1.6}
                    />

                  </div>

                  <h2 className="mt-6 text-2xl font-bold">
                    Feedback received!
                  </h2>

                  <p className="mt-3 text-muted text-sm leading-relaxed max-w-sm mx-auto">
                    Your feedback has been saved.
                    Thank you for helping improve Skillvaya.
                  </p>

                  <div className="mt-6 flex justify-center flex-wrap gap-3">

                    <Btn
                      onClick={reset}
                      variant="secondary"
                    >
                      Send another
                    </Btn>

                    <Btn to="/explore">
                      Explore careers
                      <ArrowRight size={17} />
                    </Btn>

                  </div>

                </motion.div>

              ) : (

                /* FEEDBACK FORM */

                <motion.form
                  key="form"

                  initial={
                    reduce
                      ? false
                      : { opacity: 0 }
                  }

                  animate={{ opacity: 1 }}

                  onSubmit={submit}
                >

                  <h2 className="text-2xl font-bold">
                    Share your feedback
                  </h2>

                  <p className="text-sm text-muted mt-2">
                    Tell us what is working and what is not.
                  </p>

                  <fieldset
                    disabled={busy}
                    className="mt-6 space-y-5"
                  >

                    {/* CATEGORY */}

                    <div>

                      <label
                        htmlFor="feedback-category"
                        className="block text-sm font-bold mb-2"
                      >
                        Category
                      </label>

                      <select
                        id="feedback-category"
                        className={field}
                        value={category}

                        onChange={(e) =>
                          setCategory(e.target.value)
                        }

                        required
                      >

                        <option value="">
                          Choose a category
                        </option>

                        {categories.map((item) => (

                          <option
                            key={item}
                            value={item}
                          >
                            {item}
                          </option>

                        ))}

                      </select>

                    </div>

                    {/* STAR RATING */}

                    <div>

                      <p className="text-sm font-bold mb-2">

                        How was your experience?{" "}

                        <span className="text-xs font-normal text-muted">
                          (optional)
                        </span>

                      </p>

                      <div
                        className="flex flex-wrap gap-2"
                        role="group"
                        aria-label="Experience rating"
                      >

                        {[1, 2, 3, 4, 5].map((value) => (

                          <motion.button
                            key={value}
                            type="button"

                            aria-label={
                              "Rate " + value + " out of 5"
                            }

                            aria-pressed={
                              rating === value
                            }

                            onClick={() =>
                              setRating(
                                rating === value
                                  ? 0
                                  : value
                              )
                            }

                            whileHover={
                              reduce
                                ? undefined
                                : { scale: 1.12 }
                            }

                            whileTap={
                              reduce
                                ? undefined
                                : { scale: 0.95 }
                            }

                            className={
                              "grid place-items-center rounded-lg w-11 h-11 border transition-colors " +
                              (
                                value <= rating
                                  ? "border-brand/30 bg-sage text-brand"
                                  : "border-line text-muted bg-white"
                              )
                            }
                          >

                            <Star
                              size={22}

                              fill={
                                value <= rating
                                  ? "currentColor"
                                  : "none"
                              }

                              strokeWidth={1.6}
                            />

                          </motion.button>

                        ))}

                      </div>

                      <p
                        className="mt-2 text-xs text-muted"
                        aria-live="polite"
                      >

                        {rating
                          ? [
                              "Poor",
                              "Needs improvement",
                              "Okay",
                              "Good",
                              "Excellent",
                            ][rating - 1]
                          : "Select a rating, or leave blank."}

                      </p>

                    </div>

                    {/* MESSAGE */}

                    <div>

                      <label
                        htmlFor="feedback-message"
                        className="block mb-2 text-sm font-bold"
                      >
                        Your feedback
                      </label>

                      <textarea
                        id="feedback-message"
                        required
                        minLength={10}
                        maxLength={2000}
                        value={message}

                        onChange={(e) =>
                          setMessage(e.target.value)
                        }

                        placeholder="Tell us what you experienced and what could be better..."

                        className={
                          field + " min-h-36 resize-y"
                        }
                      />

                      <p className="mt-1 text-right text-xs text-muted">
                        {message.length}/2000
                      </p>

                    </div>

                    {/* EMAIL */}

                    <div>

                      <label
                        htmlFor="feedback-email"
                        className="block text-sm font-bold mb-2"
                      >

                        Email address{" "}

                        <span className="font-normal text-xs text-muted">
                          (optional)
                        </span>

                      </label>

                      <input
                        id="feedback-email"
                        type="email"
                        maxLength={254}
                        value={email}

                        onChange={(e) =>
                          setEmail(e.target.value)
                        }

                        placeholder="Your email for possible follow-up"
                        className={field}
                      />

                      <p className="mt-2 text-xs text-muted leading-relaxed">
                        Your feedback and optional email are stored
                        in the database. Please do not include passwords
                        or sensitive personal information.
                      </p>

                    </div>

                    {/* ERROR MESSAGE */}

                    {error && (

                      <p
                        role="alert"
                        className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700"
                      >
                        {error}
                      </p>

                    )}

                    {/* SUBMIT */}

                    <Btn
                      type="submit"
                      disabled={busy}
                      className="w-full"
                    >

                      {busy
                        ? "Submitting..."
                        : "Submit feedback"}

                      <ArrowRight size={17} />

                    </Btn>

                  </fieldset>

                </motion.form>

              )}

            </AnimatePresence>

          </div>

        </Reveal>

      </div>

    </div>
  );
}