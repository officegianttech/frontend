import type { ComponentProps, ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { cn } from "cn";

type SharedModalProps = {
  open: boolean;
  onOpenChange: ComponentProps<typeof Dialog>["onOpenChange"];
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  contentClassName?: string;
  footerClassName?: string;
  showCloseButton?: boolean;
  disablePointerDismissal?: boolean;
};

export function SharedModal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
  contentClassName,
  footerClassName,
  showCloseButton = true,
  disablePointerDismissal = false,
}: SharedModalProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      disablePointerDismissal={disablePointerDismissal}
    >
      <DialogContent
        showCloseButton={showCloseButton}
        className={cn("gap-0 p-0 sm:max-w-lg", className)}
      >
        <DialogHeader className="gap-[2px] border-b border-border px-5 py-5">
          <DialogTitle className="text-lg">{title}</DialogTitle>
          {description ? (
            <DialogDescription className="text-[13px]">
              {description}
            </DialogDescription>
          ) : null}
        </DialogHeader>

        <div className={cn("px-5 py-5", contentClassName)}>{children}</div>

        {footer ? (
          <DialogFooter
            className={cn(
              "flex-row items-center justify-between gap-3 border-t border-border px-5 py-5 sm:justify-between",
              footerClassName,
            )}
          >
            {footer}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
