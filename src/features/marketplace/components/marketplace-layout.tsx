import type { ReactNode } from "react";
import { MarketplaceFooter } from "@/features/marketplace/components/marketplace-footer";
import { MarketplaceHeader } from "@/features/marketplace/components/marketplace-header";
import { MarketplaceWelcomeModal } from "@/features/marketplace/components/marketplace-welcome-modal";
import { MarketplaceCartProvider } from "@/features/marketplace/context/cart-context";
import { cn } from "cn";

type MarketplaceLayoutProps = {
  children?: ReactNode;
  mainClassName?: string;
};

export function MarketplaceLayout({
  children,
  mainClassName,
}: MarketplaceLayoutProps) {
  return (
    <MarketplaceCartProvider>
      <div className="flex min-h-svh flex-col bg-white text-navy">
        <MarketplaceHeader />
        <main className={cn("flex-1", mainClassName)}>{children}</main>
        <MarketplaceFooter />
        <MarketplaceWelcomeModal />
      </div>
    </MarketplaceCartProvider>
  );
}
