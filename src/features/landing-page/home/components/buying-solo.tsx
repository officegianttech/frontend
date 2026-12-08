import { ArrowRightIcon } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { orderSteps } from "@/features/home/data";
import { ease } from "@/features/landing-page/home/lib/motion";

export function BuyingSolo() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="solo" className="scroll-mt-20 border-t bg-white">
      <div className="mx-auto max-w-7xl px-4 py-24 md:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <motion.p
            className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.55, ease }}
          >
            For you
          </motion.p>
          <motion.h2
            className="mt-5 text-4xl font-normal tracking-[-0.03em] text-balance sm:text-5xl sm:leading-[1.15]"
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.7 }}
            transition={{ duration: 0.7, delay: 0.06, ease }}
          >
            Buying solo?
          </motion.h2>
          <motion.p
            className="mx-auto mt-4 max-w-md text-base leading-7 text-muted-foreground"
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.7, delay: 0.14, ease }}
          >
            The marketplace is open to anyone. A personal account is only needed
            when you check out.
          </motion.p>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-2 md:grid-rows-2">
          {orderSteps.map((step, index) => {
            const featured = index === 0;
            return (
              <motion.article
                key={step.title}
                className={
                  featured
                    ? "flex min-h-80 flex-col justify-between rounded-[28px] bg-navy p-8 text-white md:row-span-2 md:min-h-[34rem] md:p-10"
                    : index === 1
                      ? "flex min-h-52 flex-col justify-between rounded-[28px] bg-[#fff4eb] p-8"
                      : "flex min-h-52 flex-col justify-between rounded-[28px] bg-secondary p-8"
                }
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: 0.65,
                  delay: 0.08 + index * 0.08,
                  ease,
                }}
              >
                <span className="text-sm font-medium text-primary">
                  0{index + 1}
                </span>
                <div className={featured ? "mt-16" : "mt-8"}>
                  <h3
                    className={`font-medium tracking-[-0.03em] ${
                      featured
                        ? "max-w-sm text-4xl leading-[1.1] sm:text-5xl"
                        : "text-2xl"
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p
                    className={`mt-3 max-w-sm text-base leading-7 ${
                      featured ? "text-white/70" : "text-muted-foreground"
                    }`}
                  >
                    {step.body}
                  </p>
                  {featured ? (
                    <Link
                      to="/marketplace"
                      className="mt-8 inline-flex h-11 items-center gap-2 rounded-[10px] bg-primary px-4 text-sm font-medium text-white hover:bg-[#e56000]"
                    >
                      Shop the marketplace
                      <ArrowRightIcon className="size-3.5" />
                    </Link>
                  ) : null}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
