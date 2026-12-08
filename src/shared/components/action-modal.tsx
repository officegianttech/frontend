import { useState, type ReactNode } from "react";
import { CheckCircle, CircleNotch } from "@phosphor-icons/react";
import deleteImage from "@/assets/delete.png";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { cn } from "cn";

type ActionModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Modal heading. */
  title: ReactNode;
  /** Supporting copy under the heading. */
  description?: ReactNode;
  /**
   * Icon shown above the heading. Defaults to a check for standard actions
   * and the delete illustration for destructive actions.
   */
  icon?: ReactNode;
  /** Optional body content between description and actions (e.g. a note field). */
  children?: ReactNode;
  /** Primary action handler. May be async. */
  onConfirm: () => void | Promise<void>;
  /** Label for the primary action button. */
  confirmLabel: string;
  /** Accessible label while the action is pending. Defaults to `{confirmLabel}…`. */
  confirmPendingLabel?: string;
  /** Label for the dismiss button. Defaults to `Cancel`. */
  cancelLabel?: string;
  /** Visual style for the primary action. Defaults to `default`. */
  confirmVariant?: "default" | "destructive";
  /** Disable the primary action (e.g. while a required field is empty). */
  confirmDisabled?: boolean;
  /**
   * Controlled pending state. When omitted, pending is derived from an
   * in-flight `onConfirm` promise.
   */
  loading?: boolean;
};

export function ActionModal({
  open,
  onOpenChange,
  title,
  description,
  icon,
  children,
  onConfirm,
  confirmLabel,
  confirmPendingLabel,
  cancelLabel = "Cancel",
  confirmVariant = "default",
  confirmDisabled = false,
  loading,
}: ActionModalProps) {
  const [internalLoading, setInternalLoading] = useState(false);
  const pending = loading ?? internalLoading;
  const isDestructive = confirmVariant === "destructive";

  const resolvedIcon =
    icon ??
    (isDestructive ? (
      <img
        src={deleteImage}
        alt=""
        aria-hidden
        className="size-14 object-contain"
      />
    ) : (
      <CheckCircle className="size-5" weight="fill" />
    ));
  const useIconBadge = !icon && !isDestructive;

  async function handleConfirm() {
    if (pending || confirmDisabled) return;

    try {
      const result = onConfirm();
      if (result instanceof Promise) {
        if (loading === undefined) setInternalLoading(true);
        await result;
      }
    } finally {
      if (loading === undefined) setInternalLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        onOpenChange(next);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden p-0 sm:max-w-md"
      >
        <DialogHeader className="gap-3 px-6 pt-6 pb-0 text-left sm:text-left">
          {useIconBadge ? (
            <div
              className={cn(
                "flex size-10 items-center justify-center rounded-full",
                isDestructive
                  ? "bg-destructive/10 text-destructive"
                  : "bg-primary/10 text-primary",
              )}
            >
              {resolvedIcon}
            </div>
          ) : (
            resolvedIcon
          )}
          <div className="space-y-1.5">
            <DialogTitle className="text-lg leading-snug text-navy">
              {title}
            </DialogTitle>
            {description ? (
              <DialogDescription className="text-[13px] leading-relaxed">
                {description}
              </DialogDescription>
            ) : null}
          </div>
        </DialogHeader>

        {children ? <div className="px-6 pt-4">{children}</div> : null}

        <DialogFooter className="flex-row items-center justify-end gap-2 px-6 pt-6 pb-6 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="h-9 cursor-pointer rounded-lg px-3.5 text-[13px]"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={isDestructive ? "destructive" : "default"}
            aria-busy={pending || undefined}
            aria-label={
              pending
                ? (confirmPendingLabel ?? `${confirmLabel}…`)
                : confirmLabel
            }
            className={cn(
              "h-9 min-w-24 rounded-lg px-3.5 text-[13px]",
              pending ? "cursor-wait" : "cursor-pointer",
            )}
            disabled={pending || confirmDisabled}
            onClick={() => {
              void handleConfirm();
            }}
          >
            {pending ? (
              <CircleNotch
                weight="bold"
                className="size-5 animate-spin"
                aria-hidden
              />
            ) : (
              confirmLabel
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
