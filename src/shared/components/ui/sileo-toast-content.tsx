import { X } from "@phosphor-icons/react";
import type { MouseEvent, ReactNode } from "react";
import type { ToastT } from "sonner";

type SileoToastContentProps = {
  source: ToastT;
  title: ReactNode;
  description: ReactNode;
  dismissLabel: string;
  onFinish: (reason: "manual" | "programmatic") => void;
};

export function SileoToastContent({
  source,
  title,
  description,
  dismissLabel,
  onFinish,
}: SileoToastContentProps) {
  const canClose =
    source.closeButton &&
    source.dismissible !== false &&
    source.type !== "loading";

  return (
    <div
      className="og-toast-content"
      onPointerDown={(event) => event.stopPropagation()}
    >
      {source.jsx ?? (
        <>
          {typeof title !== "string" && title ? (
            <div className="og-toast-full-title">{title}</div>
          ) : null}
          {description ? (
            <div className="og-toast-message">{description}</div>
          ) : null}
        </>
      )}
      {(source.action || source.cancel || canClose) && (
        <div className="og-toast-controls">
          {(["action", "cancel"] as const).map((key) => {
            const control = source[key];
            if (!control) return null;
            if (typeof control !== "object" || !("onClick" in control)) {
              return control;
            }
            return (
              <a
                key={key}
                role="button"
                tabIndex={0}
                className="og-toast-action"
                data-toast-action={key}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.currentTarget.click();
                  }
                }}
                onClick={(event) => {
                  event.stopPropagation();
                  if (key === "cancel" && source.dismissible === false) return;
                  control.onClick(
                    event as unknown as MouseEvent<HTMLButtonElement>,
                  );
                  if (!event.defaultPrevented) onFinish("programmatic");
                }}
              >
                {control.label}
              </a>
            );
          })}
          {canClose ? (
            <a
              role="button"
              tabIndex={0}
              className="og-toast-dismiss"
              aria-label={dismissLabel}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.currentTarget.click();
                }
              }}
              onClick={(event) => {
                event.stopPropagation();
                onFinish("manual");
              }}
            >
              <X size={14} weight="bold" aria-hidden />
            </a>
          ) : null}
        </div>
      )}
    </div>
  );
}
