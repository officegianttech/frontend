import { motion, useReducedMotion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { ease } from "@/features/marketplace/lib/motion";

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.18,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease },
  },
};

const reducedContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0 } },
};

const reducedItem: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.2 } },
};

type AuthStaggerProps = {
  children: ReactNode;
  className?: string;
};

export function AuthStagger({ children, className }: AuthStaggerProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      variants={reduceMotion ? reducedContainer : containerVariants}
      initial="hidden"
      animate="show"
    >
      {children}
    </motion.div>
  );
}

export function AuthStaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      variants={reduceMotion ? reducedItem : itemVariants}
    >
      {children}
    </motion.div>
  );
}
