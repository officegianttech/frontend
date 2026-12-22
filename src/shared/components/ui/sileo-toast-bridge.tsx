import {
  CheckCircle,
  CircleNotch,
  Info,
  Warning,
  WarningCircle,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useRef } from "react";
import { sileo, type SileoOptions } from "sileo";
import { toast, type ToastT } from "sonner";
import { SileoToastContent } from "@/shared/components/ui/sileo-toast-content";

type ToastKind = "success" | "error" | "warning" | "loading" | "info";

type SileoToastOptions = SileoOptions & { id: string };

type ToastEntry = {
  source: ToastT;
  target: string;
  remaining: number;
  started: number;
  timer?: ReturnType<typeof setTimeout>;
};

function toastKind(type: ToastT["type"]): ToastKind {
  if (
    type === "success" ||
    type === "error" ||
    type === "warning" ||
    type === "loading"
  ) {
    return type;
  }
  return "info";
}

function ToastGlyph({ kind }: { kind: ToastKind }) {
  const className = "size-[22px]";
  if (kind === "success") {
    return <CheckCircle className={`${className} text-primary`} weight="fill" />;
  }
  if (kind === "error") {
    return (
      <WarningCircle className={`${className} text-destructive`} weight="fill" />
    );
  }
  if (kind === "warning") {
    return <Warning className={`${className} text-primary`} weight="fill" />;
  }
  if (kind === "loading") {
    return (
      <CircleNotch className={`${className} animate-spin text-navy`} weight="bold" />
    );
  }
  return <Info className={`${className} text-navy`} weight="fill" />;
}

export function useSileoToastBridge(toasts: ToastT[], dismissLabel: string) {
  const entries = useRef(new Map<string | number, ToastEntry>());
  const paused = useRef(false);

  const finish = useCallback(
    (
      sourceId: string | number,
      reason: "manual" | "timeout" | "programmatic",
    ) => {
      const entry = entries.current.get(sourceId);
      if (!entry) return;
      entries.current.delete(sourceId);
      clearTimeout(entry.timer);
      sileo.dismiss(entry.target);
      toast.dismiss(sourceId);
      if (reason === "manual") entry.source.onDismiss?.(entry.source);
      if (reason === "timeout") entry.source.onAutoClose?.(entry.source);
    },
    [],
  );

  const schedule = useCallback(
    (entry: ToastEntry) => {
      if (paused.current || !Number.isFinite(entry.remaining)) return;
      entry.started = Date.now();
      entry.timer = setTimeout(
        () => finish(entry.source.id, "timeout"),
        entry.remaining,
      );
    },
    [finish],
  );

  useEffect(() => {
    const active = new Set(toasts.map((item) => item.id));
    for (const id of entries.current.keys()) {
      if (!active.has(id)) finish(id, "programmatic");
    }

    for (const item of toasts) {
      const previous = entries.current.get(item.id);
      if (previous?.source === item) continue;
      clearTimeout(previous?.timer);

      const target = `og-toast-${item.id}`;
      const kind = toastKind(item.type);
      const title =
        typeof item.title === "function" ? item.title() : item.title;
      const description =
        typeof item.description === "function"
          ? item.description()
          : item.description;
      const canClose =
        item.closeButton && item.dismissible !== false && kind !== "loading";
      const hasControls = Boolean(item.action || item.cancel || canClose);

      const options: SileoToastOptions = {
        id: target,
        type: kind,
        title: typeof title === "string" ? title : "",
        duration: null,
        fill: "#ffffff",
        autopilot: { expand: 400, collapse: 0 },
        position: "top-center",
        icon: (
          <span data-og-toast-id={target}>
            {item.icon ?? <ToastGlyph kind={kind} />}
          </span>
        ),
        description:
          item.jsx ||
          description ||
          hasControls ||
          (title && typeof title !== "string") ? (
            <SileoToastContent
              source={item}
              title={title}
              description={description}
              dismissLabel={dismissLabel}
              onFinish={(reason) => finish(item.id, reason)}
            />
          ) : undefined,
      };

      const entry: ToastEntry = {
        source: item,
        target,
        remaining: kind === "loading" ? Infinity : (item.duration ?? 6000),
        started: Date.now(),
      };
      entries.current.set(item.id, entry);
      sileo.show(options);
      schedule(entry);
    }
  }, [toasts, dismissLabel, finish, schedule]);

  useEffect(() => {
    const host = document.querySelector("[data-og-toast-host]");
    if (!host) return;
    let alive = true;
    const mountedEntries = entries.current;

    const pause = () => {
      if (paused.current) return;
      paused.current = true;
      for (const entry of entries.current.values()) {
        clearTimeout(entry.timer);
        entry.remaining = Math.max(
          0,
          entry.remaining - (Date.now() - entry.started),
        );
      }
    };

    const resume = () => {
      if (
        document.hidden ||
        host.matches(":hover") ||
        host.contains(document.activeElement)
      ) {
        return;
      }
      paused.current = false;
      for (const entry of entries.current.values()) {
        clearTimeout(entry.timer);
        schedule(entry);
      }
    };

    const observer = new MutationObserver(() => {
      if (!alive) return;
      for (const element of host.querySelectorAll(
        '[data-sileo-toast][data-exiting="true"]',
      )) {
        const id = element
          .querySelector("[data-og-toast-id]")
          ?.getAttribute("data-og-toast-id");
        const entry = Array.from(entries.current.values()).find(
          (candidate) => candidate.target === id,
        );
        if (entry) finish(entry.source.id, "manual");
      }
    });

    observer.observe(host, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-exiting"],
    });
    host.addEventListener("mouseenter", pause, true);
    host.addEventListener("mouseleave", resume, true);
    host.addEventListener("focusin", pause);
    host.addEventListener("focusout", () => queueMicrotask(resume));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) pause();
      else resume();
    });

    return () => {
      alive = false;
      observer.disconnect();
      host.removeEventListener("mouseenter", pause, true);
      host.removeEventListener("mouseleave", resume, true);
      for (const entry of mountedEntries.values()) {
        clearTimeout(entry.timer);
        sileo.dismiss(entry.target);
      }
      mountedEntries.clear();
      paused.current = false;
    };
  }, [finish, schedule]);
}
