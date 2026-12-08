import type { CSSProperties } from "react";
import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const toasterStyle = {
  fontFamily: "var(--font-sans)",
  "--normal-bg": "var(--popover)",
  "--normal-border": "var(--border)",
  "--normal-text": "var(--foreground)",
  "--border-radius": "var(--radius-xl)",
} as CSSProperties;

export function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="top-center"
      offset={20}
      icons={{
        success: <CheckCircle className="size-4 text-primary" weight="fill" />,
        error: (
          <WarningCircle className="size-4 text-destructive" weight="fill" />
        ),
      }}
      toastOptions={{
        classNames: {
          toast:
            "font-sans! shadow-[0_8px_24px_rgb(11_25_44/0.08)]! gap-2.5!",
          title: "text-sm font-medium",
          description: "text-sm text-muted-foreground!",
          icon: "size-4!",
        },
      }}
      style={toasterStyle}
      {...props}
    />
  );
}
