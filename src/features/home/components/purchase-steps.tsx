import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react";
import approvalCover from "@/assets/vitaly-gariev-egzaAVwBYrY-unsplash.jpg";
import invoiceCover from "@/assets/vitaly-gariev-dEmlP20lTo8-unsplash.jpg";
import requestCover from "@/assets/vitaly-gariev-Ad2TAPEhliE-unsplash.jpg";

const steps = [
  {
    title: "Purchase requisitions",
    note: "Record the supplies, quantities, and cost before an order is placed.",
    cover: requestCover,
  },
  {
    title: "Expenditure approval",
    note: "Check each request against the budget, and release the order only once it is approved.",
    cover: approvalCover,
  },
  {
    title: "Invoice management",
    note: "Invoice the approved order, with each line and the total, ready to pay and file.",
    cover: invoiceCover,
  },
];

const ease = [0.22, 1, 0.36, 1] as const;
const duration = 7000;

export function PurchaseSteps() {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
  const progress = useMotionValue(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const inViewRef = useRef(false);
  const step = steps[active];

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    progress.set(reduceMotion ? 1 : 0);
    if (reduceMotion) return;

    let frame = 0;
    let start = performance.now();
    let elapsed = 0;
    let running = false;

    const tick = (now: number) => {
      const shouldRun = inViewRef.current && !pausedRef.current;
      if (shouldRun) {
        if (!running) start = now;
        const ratio = Math.min(1, (elapsed + now - start) / duration);
        progress.set(ratio);
        if (ratio >= 1) {
          setActive((index) => (index + 1) % steps.length);
          return;
        }
      } else if (running) {
        elapsed += now - start;
      }
      running = shouldRun;
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, progress, reduceMotion]);

  return (
    <div
      ref={rootRef}
      className="mt-16"
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
    >
      <div className="grid gap-10 sm:grid-cols-3 sm:gap-10">
        {steps.map((item, index) => {
          const isActive = index === active;
          return (
            <motion.button
              key={item.title}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActive(index)}
              className="relative pt-6 text-left"
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.65, delay: 0.1 + index * 0.08, ease }}
            >
              <motion.span
                className="absolute inset-x-0 top-0 h-0.5 origin-left bg-navy/5"
                aria-hidden
                initial={reduceMotion ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.7, delay: 0.16 + index * 0.08, ease }}
              />
              {isActive ? (
                <motion.span
                  className="absolute inset-x-0 top-0 h-0.5 origin-left bg-primary"
                  style={{ scaleX: progress }}
                  aria-hidden
                />
              ) : null}
              <span className="block text-lg font-medium tracking-[-0.02em] text-navy">
                {item.title}
              </span>
              <span
                className={`mt-1 block text-sm leading-5 transition-colors duration-300 ${
                  isActive ? "text-navy/70" : "text-navy/30"
                }`}
              >
                {item.note}
              </span>
            </motion.button>
          );
        })}
      </div>

      <motion.div
        className="relative mt-12 h-[22rem] overflow-hidden rounded-[24px] bg-secondary sm:mt-14 sm:h-[28rem] lg:h-[34rem]"
        initial={reduceMotion ? false : { opacity: 0, y: 36, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.85, delay: 0.18, ease }}
      >
        <AnimatePresence initial={false}>
          <motion.img
            key={step.title}
            src={step.cover}
            alt=""
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.5, ease }}
            className="absolute inset-0 size-full object-cover"
          />
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
