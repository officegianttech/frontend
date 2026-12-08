import type { ReactNode } from "react";
import { SiteFooter } from "@/features/home/components/site-footer";
import { SiteHeader } from "@/features/home/components/site-header";
import { cn } from "cn";

type SiteLayoutProps = {
  variant?: "paper" | "ink";
  children: ReactNode;
  mainClassName?: string;
};

export function SiteLayout({
  variant = "paper",
  children,
  mainClassName,
}: SiteLayoutProps) {
  return (
    <div className="min-h-svh bg-white text-navy">
      <SiteHeader variant={variant} />
      <main className={cn(mainClassName)}>{children}</main>
      <SiteFooter variant={variant} />
    </div>
  );
}
