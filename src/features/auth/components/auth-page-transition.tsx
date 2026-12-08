import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Outlet, useLocation } from "react-router-dom";

export function AuthPageTransition() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={
          reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, filter: "blur(2px)" }
        }
        animate={
          reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }
        }
        exit={
          reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(2px)" }
        }
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <Outlet />
      </motion.div>
    </AnimatePresence>
  );
}
