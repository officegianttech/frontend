import { ArrowRightIcon } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import heroCardImage from "@/assets/vecteezy_teamwork-on-the-warehouse-floor-as-staff-carry-boxes-down_69740204.jpg";
import { ease } from "@/features/landing-page/home/lib/motion";
import { corporateUrl } from "@/shared/lib/apps";

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="bg-navy text-white">
      <div className="px-4">
        <div className="mx-auto max-w-7xl border-x border-white/10">
          <div className="mx-auto max-w-4xl px-4 pt-24 text-center sm:pt-32 md:px-10">
            <motion.p
              className="text-sm font-medium text-[#9ac9e2]"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
            >
              Trusted by fast growing B2B companies
            </motion.p>
            <motion.h1
              className="mt-5 text-5xl font-normal tracking-[-0.03em] text-balance sm:text-6xl sm:leading-[1.05] lg:text-[72px]"
              initial={reduceMotion ? false : { opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease }}
            >
              The ultimate marketplace for every office need.
            </motion.h1>
            <motion.p
              className="mx-auto mt-6 max-w-lg text-base leading-7 text-pretty text-white/75"
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18, ease }}
            >
              Paper, pens, printers, furniture, and the rest of what an office
              keeps running out of. Shop for yourself, or open a corporate
              account.
            </motion.p>
            <motion.div
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.28, ease }}
            >
              <Link
                to="/marketplace"
                className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-primary px-4 text-sm font-medium text-white hover:bg-[#e56000]"
              >
                Create account
              </Link>
              <a
                href={corporateUrl("/signup/corporate")}
                className="inline-flex h-11 items-center rounded-[10px] bg-white/10 px-4 text-sm text-white hover:bg-white/15"
              >
                Browse marketplace
              </a>
            </motion.div>
          </div>

          <div className="grid gap-4 px-4 pt-16 pb-16 md:grid-cols-[minmax(0,856fr)_minmax(0,328fr)] md:px-10 md:pt-24 md:pb-48">
            <motion.div
              className="relative h-72 overflow-hidden rounded-xl md:h-[400px]"
              initial={
                reduceMotion ? false : { opacity: 0, y: 40, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.2, ease }}
            >
              <img
                src={heroCardImage}
                alt="Warehouse staff carrying boxes down an aisle"
                className="size-full object-cover"
              />
            </motion.div>
            <motion.div
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/10 p-6 sm:p-8 md:h-[400px]"
              initial={
                reduceMotion ? false : { opacity: 0, y: 40, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.32, ease }}
            >
              <p className="text-8xl leading-none text-primary" aria-hidden>
                ”
              </p>
              <div className="mt-10">
                <p className="text-lg leading-7">
                  The same supplies, with someone to approve them before the
                  company pays.
                </p>
                <a
                  href={corporateUrl("/signup/corporate")}
                  className="mt-6 inline-flex items-center gap-1.5 text-base text-white/80 hover:text-white"
                >
                  Contact sales
                  <ArrowRightIcon
                    className="mt-0.5 size-4.5"
                    weight="regular"
                  />
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
