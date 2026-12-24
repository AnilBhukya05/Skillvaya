import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  useScroll,
  AnimatePresence,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
export function PageTransition({ children, identity }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      key={identity}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.28, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
export function Reveal({ children, className = "", delay = 0 }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.65,
        delay: reduce ? 0 : delay,
        ease: [0.21, 0.7, 0.26, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
export function Stagger({ children, className = "" }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount: 0.06 }}
      variants={{
        hidden: {},
        shown: { transition: { staggerChildren: reduce ? 0 : 0.055 } },
      }}
    >
      {children}
    </motion.div>
  );
}
export function StaggerItem({ children, className = "" }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      layout={reduce ? false : true}
      variants={{
        hidden: { opacity: 0, y: 15 },
        shown: { opacity: 1, y: 0, transition: { duration: 0.35 } },
      }}
    >
      {children}
    </motion.div>
  );
}
export function Counter({ value, suffix = "" }) {
  const ref = useRef(null),
    visible = useInView(ref, { once: true, amount: 0.45 }),
    reduce = useReducedMotion();
  const motionValue = useMotionValue(0),
    spring = useSpring(motionValue, { stiffness: 75, damping: 22 });
  const [shown, setShown] = useState(reduce ? value : 0);
  useEffect(
    () => spring.on("change", (n) => setShown(Math.round(n))),
    [spring],
  );
  useEffect(() => {
    if (reduce) {
      setShown(value);
      return;
    }
    if (visible) {
      motionValue.set(value);
    }
  }, [value, visible, reduce, motionValue]);
  return (
    <span ref={ref} aria-label={value + suffix} className="tabular-nums">
      <span aria-hidden="true">
        {shown}
        {suffix}
      </span>
    </span>
  );
}
export function ReadingProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 35,
    restDelta: 0.001,
  });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[70] h-[3px] origin-left bg-mint"
      style={{ scaleX: reduce ? scrollYProgress : scaleX }}
    />
  );
}
export function ProgressBar({ value, className = "" }) {
  const reduce = useReducedMotion();
  return (
    <div
      className={"h-2 bg-sage rounded-full overflow-hidden " + className}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        className="h-full bg-brand rounded-full"
        initial={reduce ? false : { width: 0 }}
        animate={{ width: Math.max(0, Math.min(value, 100)) + "%" }}
        transition={{ duration: reduce ? 0 : 0.7, ease: "easeOut" }}
      />
    </div>
  );
}
