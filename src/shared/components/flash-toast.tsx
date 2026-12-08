import { useEffect } from "react";
import { CheckCircle, WarningCircle, X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "cn";

export type FlashToastMessage = {
  tone: "success" | "error" | "neutral";
  title: string;
  detail?: string;
};

type FlashToastProps = {
  message: FlashToastMessage | null;
  onDismiss: () => void;
  durationMs?: number;
};

export function FlashToast({
  message,
  onDismiss,
  durationMs = 4200,
}: FlashToastProps) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [message, durationMs, onDismiss]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <AnimatePresence>
        {message ? (
          <motion.div
            key={`${message.tone}-${message.title}`}
            role="status"
            initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border bg-white px-4 py-3 shadow-lg",
              message.tone === "success" && "border-emerald-200",
              message.tone === "error" && "border-red-200",
              message.tone === "neutral" && "border-border",
            )}
          >
            {message.tone === "success" ? (
              <CheckCircle
                className="mt-0.5 size-5 shrink-0 text-emerald-600"
                weight="fill"
              />
            ) : message.tone === "error" ? (
              <WarningCircle
                className="mt-0.5 size-5 shrink-0 text-red-600"
                weight="fill"
              />
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-navy">{message.title}</p>
              {message.detail ? (
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {message.detail}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onDismiss}
              className="cursor-pointer rounded-md p-1 text-muted-foreground transition-colors hover:bg-[#faf6f1] hover:text-navy"
              aria-label="Dismiss"
            >
              <X className="size-4" weight="bold" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
