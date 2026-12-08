import * as React from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { cn } from "cn";

const HighlightIdContext = React.createContext<string | null>(null);

export function MenuHighlightScope({
  children,
}: {
  children: React.ReactNode;
}) {
  const id = React.useId();

  return (
    <HighlightIdContext.Provider value={id}>
      <LayoutGroup id={id}>{children}</LayoutGroup>
    </HighlightIdContext.Provider>
  );
}

export function MenuHighlight({
  active,
  className,
}: {
  active: boolean;
  className?: string;
}) {
  const id = React.useContext(HighlightIdContext);
  const reduceMotion = useReducedMotion();

  if (!active || !id) return null;

  return (
    <motion.span
      layoutId={id}
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 rounded-md bg-accent",
        className,
      )}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 420, damping: 32, mass: 0.55 }
      }
    />
  );
}
