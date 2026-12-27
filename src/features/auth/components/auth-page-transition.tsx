import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Outlet, useLocation } from "react-router-dom";
import { ease } from "@/features/marketplace/lib/motion";

export function AuthPageTransition() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const contentRef = useRef<HTMLDivElement>(null);
  const isFirstPath = useRef(true);
  const [height, setHeight] = useState<number | "auto">("auto");

  useLayoutEffect(() => {
    const node = contentRef.current;
    if (!node) return;

    const measure = () => node.offsetHeight;

    if (isFirstPath.current) {
      isFirstPath.current = false;
    } else {
      setHeight(measure());
    }

    const observer = new ResizeObserver(() => {
      setHeight((current) => (current === "auto" ? "auto" : measure()));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [location.pathname]);

  return (
    <motion.div
      className="relative w-full overflow-hidden"
      initial={false}
      animate={reduceMotion ? undefined : { height }}
      transition={{ duration: 0.48, ease }}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={location.pathname}
          ref={contentRef}
          className="w-full"
          initial={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 10, filter: "blur(3px)" }
          }
          animate={
            reduceMotion
              ? { opacity: 1 }
              : { opacity: 1, y: 0, filter: "blur(0px)" }
          }
          exit={
            reduceMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  y: -8,
                  filter: "blur(3px)",
                  position: "absolute",
                  left: 0,
                  right: 0,
                }
          }
          transition={{ duration: reduceMotion ? 0.16 : 0.32, ease }}
        >
          <Outlet />
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
