import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link, Navigate } from "react-router-dom";
import { useCurrentSession } from "@/features/auth/services";
import { MarketplaceCheckoutForm } from "@/features/marketplace/components/marketplace-checkout-form";
import { MarketplaceCheckoutSummary } from "@/features/marketplace/components/marketplace-checkout-summary";
import { MarketplaceCheckoutVerify } from "@/features/marketplace/components/marketplace-checkout-verify";
import { MarketplaceLayout } from "@/features/marketplace/components/marketplace-layout";
import { useMarketplaceCart } from "@/features/marketplace/context/cart-context";
import { ease } from "@/features/marketplace/lib/motion";

export function MarketplaceCheckoutPage() {
  return (
    <MarketplaceLayout>
      <MarketplaceCheckoutContent />
    </MarketplaceLayout>
  );
}

function MarketplaceCheckoutContent() {
  const reduceMotion = useReducedMotion();
  const session = useCurrentSession();
  const { itemCount } = useMarketplaceCart();
  const [paying, setPaying] = useState(false);
  const emailVerified = session.data?.user?.emailVerified === true;

  if (itemCount === 0) {
    return <Navigate to="/cart" replace />;
  }

  return (
    <div className="mx-auto min-h-screen max-w-marketplace px-4 pt-4 pb-10 md:px-6 md:pt-6 md:pb-16">
      <motion.nav
        aria-label="Breadcrumb"
        className="text-[11px] text-muted-foreground md:text-sm"
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
      >
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <Link
              to="/"
              className="transition-colors hover:text-navy"
            >
              Marketplace
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link
              to="/cart"
              className="transition-colors hover:text-navy"
            >
              Cart
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li className="text-navy">Checkout</li>
        </ol>
      </motion.nav>
      <motion.h1
        className="mt-4 text-base font-semibold tracking-[-0.03em] text-navy md:mt-6 md:text-2xl"
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease }}
      >
        Checkout
      </motion.h1>
      {emailVerified ? (
        <div className="mt-5 grid gap-6 md:mt-8 md:gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,28rem)] lg:items-start lg:gap-12">
          <MarketplaceCheckoutForm onPayingChange={setPaying} />
          <MarketplaceCheckoutSummary paying={paying} />
        </div>
      ) : (
        <div className="mt-5 md:mt-8">
          <MarketplaceCheckoutVerify />
        </div>
      )}
    </div>
  );
}
