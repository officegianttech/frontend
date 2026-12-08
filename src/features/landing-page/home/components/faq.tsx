import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { homeQuestions } from "@/features/home/data";
import { ease } from "@/features/landing-page/home/lib/motion";
import { corporateUrl } from "@/shared/lib/apps";

function FaqItem({
  question,
  answer,
  index,
  reduceMotion,
}: {
  question: string;
  answer: string;
  index: number;
  reduceMotion: boolean | null;
}) {
  const [open, setOpen] = useState(false);
  const answerId = `question-${index}`;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.55, delay: 0.08 + index * 0.06, ease }}
    >
      <div className="border-b">
        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-base font-medium"
          aria-expanded={open}
          aria-controls={answerId}
          onClick={() => setOpen((value) => !value)}
        >
          {question}
          <span
            aria-hidden
            className={`text-xl leading-none text-muted-foreground ${
              open ? "rotate-45" : ""
            } ${
              reduceMotion
                ? ""
                : "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            }`}
          >
            +
          </span>
        </button>
        <motion.div
          id={answerId}
          initial={false}
          animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  height: { duration: 0.4, ease },
                  opacity: { duration: 0.25, delay: open ? 0.08 : 0, ease },
                }
          }
          className="overflow-hidden"
        >
          <p className="max-w-xl pb-5 text-sm leading-6 text-muted-foreground">
            {answer}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}

export function Faq({
  ctaTo = corporateUrl("/signup/corporate"),
  ctaLabel = "Contact us",
}: {
  ctaTo?: string;
  ctaLabel?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <section id="questions" className="scroll-mt-20 border-t">
      <div className="mx-auto max-w-5xl px-4 py-24 md:px-10">
        <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-16">
          <motion.h2
            className="text-4xl font-normal tracking-[-0.03em] text-balance sm:text-5xl sm:leading-[1.15]"
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.7 }}
            transition={{ duration: 0.7, delay: 0.06, ease }}
          >
            Common questions, straight answers.
          </motion.h2>
          <div className="max-w-xs lg:ml-auto lg:text-right">
            <motion.p
              className="text-[15px] leading-6 text-muted-foreground"
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: 0.7, delay: 0.14, ease }}
            >
              Have a question that's not covered here? Reach out and we'll get
              back to you within 24 hours.
            </motion.p>
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: 0.6, delay: 0.22, ease }}
            >
              {ctaTo.startsWith("http") ? (
                <a
                  href={ctaTo}
                  className="mt-6 inline-flex h-11 items-center gap-2 rounded-[10px] bg-navy px-4 text-sm font-medium text-white hover:bg-[#02364f]"
                >
                  {ctaLabel}
                </a>
              ) : (
                <Link
                  to={ctaTo}
                  className="mt-6 inline-flex h-11 items-center gap-2 rounded-[10px] bg-navy px-4 text-sm font-medium text-white hover:bg-[#02364f]"
                >
                  {ctaLabel}
                </Link>
              )}
            </motion.div>
          </div>
        </div>
        <motion.div
          className="mt-16 h-px origin-left bg-border"
          initial={reduceMotion ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.7, ease }}
        />
        <div>
          {homeQuestions.map((item, index) => (
            <FaqItem
              key={item.q}
              question={item.q}
              answer={item.a}
              index={index}
              reduceMotion={reduceMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
