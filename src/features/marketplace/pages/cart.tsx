import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { MarketplaceCartLines } from "@/features/marketplace/components/marketplace-cart-lines";
import { MarketplaceCartSummary } from "@/features/marketplace/components/marketplace-cart-summary";
import { MarketplaceLayout } from "@/features/marketplace/components/marketplace-layout";
import { MarketplaceProductRail } from "@/features/marketplace/components/marketplace-product-rail";
import { useMarketplaceCart } from "@/features/marketplace/context/cart-context";
import { ease } from "@/features/marketplace/lib/motion";
import { toMarketplaceCardProduct } from "@/features/marketplace/lib/products";
import { useMarketplaceProducts } from "@/features/marketplace/services/products";

export function MarketplaceCartPage() {
  return (
    <MarketplaceLayout>
      <MarketplaceCartContent />
    </MarketplaceLayout>
  );
}

function MarketplaceCartContent() {
  const reduceMotion = useReducedMotion();
  const { lines, isHydrating } = useMarketplaceCart();
  const inCart = new Set(lines.map((line) => line.slug));
  const listingsQuery = useMarketplaceProducts({ sort: "newest", limit: 18 });
  const recommended = (listingsQuery.data?.items ?? [])
    .filter((product) => !inCart.has(product.id))
    .map(toMarketplaceCardProduct);

  return (
    <div className="mx-auto min-h-screen max-w-marketplace px-4 pt-4 pb-10 md:px-6 md:pt-6 md:pb-16">
      <motion.nav
        aria-label="Breadcrumb"
        className="text-xs text-muted-foreground md:text-sm"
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
          <li className="text-navy">Cart</li>
        </ol>
      </motion.nav>
      <motion.h1
        className="mt-4 text-lg font-medium tracking-[-0.03em] text-navy md:mt-6 md:text-3xl"
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease }}
      >
        Cart
      </motion.h1>
      {isHydrating && lines.length > 0 ? (
        <p className="mt-2 text-xs text-muted-foreground md:text-sm">
          Updating listings…
        </p>
      ) : null}
      <div className="mt-5 grid gap-6 md:mt-8 md:gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,28rem)] lg:items-start lg:gap-12">
        <MarketplaceCartLines />
        <MarketplaceCartSummary />
      </div>
      {recommended.length > 0 ? (
        <div className="mt-10 md:mt-14">
          <MarketplaceProductRail
            id="cart-recommended"
            title="You might also need"
            products={recommended}
            flush
          />
        </div>
      ) : null}
    </div>
  );
}
