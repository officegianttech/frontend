import { createPortal } from "react-dom";
import { useSonner } from "sonner";
import { Toaster as SileoToaster } from "sileo";
import { useSileoToastBridge } from "@/shared/components/ui/sileo-toast-bridge";
import "sileo/styles.css";
import "@/shared/components/ui/sileo-toaster.css";

export function Toaster({
  dismissLabel = "Dismiss notification",
}: {
  dismissLabel?: string;
}) {
  const { toasts } = useSonner();
  useSileoToastBridge(toasts, dismissLabel);

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div data-og-toast-host>
      <SileoToaster position="top-center" theme="light" />
    </div>,
    document.body,
  );
}
