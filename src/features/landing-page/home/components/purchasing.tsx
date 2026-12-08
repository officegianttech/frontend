import { motion, useReducedMotion } from "motion/react";
import { PurchaseSteps } from "@/features/home/components/purchase-steps";
import { ease } from "@/features/landing-page/home/lib/motion";

export function Purchasing() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-24 md:px-10">
        <div className="max-w-2xl">
          <motion.h2
            className="mt-6 text-4xl font-normal tracking-[-0.03em] text-balance sm:text-5xl sm:leading-[1.15]"
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.7 }}
            transition={{ duration: 0.7, delay: 0.06, ease }}
          >
            Purchasing for the office, <br /> from the request to the invoice.
          </motion.h2>
        </div>
        <PurchaseSteps />
      </div>
    </section>
  );
}
