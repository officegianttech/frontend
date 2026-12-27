import { motion, useReducedMotion } from "motion/react";
import authBackground from "@/assets/vecteezy_soft-colorful-background-with-gradient-pastel-color-palette_20638364.jpg";
import { AuthPageTransition } from "@/features/auth/components/auth-page-transition";
import { Logo } from "@/shared/components/brand/logo";
import { corporateUrl } from "@/shared/lib/apps";
import { ease } from "@/features/marketplace/lib/motion";

const helpHref = corporateUrl("/support");

export function AuthLayout() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-start overflow-y-auto bg-white px-6 py-5 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
      <motion.img
        src={authBackground}
        alt=""
        aria-hidden="true"
        width={1920}
        height={700}
        decoding="async"
        className="pointer-events-none absolute inset-0 size-full object-cover"
        initial={reduceMotion ? false : { opacity: 0, scale: 1.06 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduceMotion ? 0.2 : 1.15, ease }}
      />
      <div
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-white/5 via-white to-white"
        aria-hidden
      />
      <div className="relative z-10 my-auto flex w-full max-w-md flex-col items-center gap-8 sm:gap-10">
        <motion.div
          className="relative flex w-full flex-col"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0.2 : 0.55, ease }}
        >
          <motion.header
            className="flex w-full shrink-0 items-center justify-center"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: reduceMotion ? 0.2 : 0.4,
              delay: reduceMotion ? 0 : 0.28,
              ease,
            }}
          >
            <Logo />
          </motion.header>
          <main className="flex min-h-0 w-full min-w-0 flex-1 flex-col items-center self-stretch pt-6 sm:pt-8">
            <AuthPageTransition />
          </main>
        </motion.div>
        <motion.p
          className="pb-1 text-center text-[11px] text-navy sm:text-xs"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0.2 : 0.45,
            delay: reduceMotion ? 0 : 0.4,
            ease,
          }}
        >
          <a
            href={helpHref}
            className="cursor-pointer font-normal no-underline transition-colors hover:text-navy hover:underline"
          >
            Business account?
          </a>
        </motion.p>
      </div>
    </div>
  );
}
