import { motion, useReducedMotion } from "motion/react";
import { InquiryForm } from "@/features/landing-page/book-demo/components/inquiry-form";
import { ease } from "@/features/landing-page/home/lib/motion";

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="px-4">
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 border-x border-white/10 px-4 py-16 md:px-10 lg:grid-cols-[minmax(0,1fr)_34rem] lg:gap-16 lg:py-24">
          <div className="lg:sticky lg:top-28">
            <motion.p
              className="text-sm font-medium text-[#9ac9e2]"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
            >
              Quick response time
            </motion.p>
            <motion.h1
              className="mt-6 text-5xl font-normal tracking-[-0.03em] text-balance sm:text-6xl sm:leading-[1.05]"
              initial={reduceMotion ? false : { opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease }}
            >
              Book a demo
            </motion.h1>
            <motion.p
              className="mt-5 max-w-md text-base leading-6 text-white/70"
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18, ease }}
            >
              See how a company account works, from a request through approval
              to an invoice. We'll reply within one business day.
            </motion.p>
          </div>
          <InquiryForm />
        </div>
      </div>
    </section>
  );
}
