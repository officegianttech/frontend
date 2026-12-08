import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link, Navigate } from "react-router-dom";
import { MarketplaceCheckoutForm } from "@/features/marketplace/components/marketplace-checkout-form";
import { MarketplaceCheckoutSummary } from "@/features/marketplace/components/marketplace-checkout-summary";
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
  const { itemCount } = useMarketplaceCart();
  const [paying, setPaying] = useState(false);

  if (itemCount === 0) {
    return <Navigate to="/marketplace/cart" replace />;
  }

  return (
    <div className="mx-auto max-w-marketplace px-4 pt-6 pb-12 md:px-6 md:pb-16 min-h-screen">
      <motion.nav
        aria-label="Breadcrumb"
        className="text-sm text-muted-foreground"
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
      >
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <Link
              to="/marketplace"
              className="transition-colors hover:text-navy"
            >
              Marketplace
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link
              to="/marketplace/cart"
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
        className="mt-6 text-2xl font-medium tracking-[-0.03em] text-navy md:text-3xl"
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease }}
      >
        Checkout
      </motion.h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,28rem)] lg:items-start lg:gap-12">
        <MarketplaceCheckoutForm onPayingChange={setPaying} />
        <MarketplaceCheckoutSummary paying={paying} />
      </div>
    </div>
  );
}
