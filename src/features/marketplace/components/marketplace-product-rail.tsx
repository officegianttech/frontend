import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import {
  MarketplaceProductCard,
  MarketplaceProductCardSkeleton,
} from "@/features/marketplace/components/marketplace-product-card";
import type { MarketplaceCardProduct } from "@/features/marketplace/lib/products";
import {
  marketplaceSlideItemStyle,
  marketplaceSlideStyle,
  useMarketplaceSlide,
} from "@/features/marketplace/lib/marketplace-row";
import {
  ease,
  marketplaceViewport,
} from "@/features/marketplace/lib/motion";

const gap = "1.25rem";

const arrowClassName =
  "inline-flex size-5 cursor-pointer items-center justify-center rounded-full border border-navy bg-white text-navy transition-colors duration-300 hover:bg-secondary md:size-8";

type MarketplaceProductRailProps = {
  id: string;
  title: string;
  products: MarketplaceCardProduct[];
  loading?: boolean;
  error?: string | null;
  flush?: boolean;
};

export function MarketplaceProductRail({
  id,
  title,
  products,
  loading = false,
  error = null,
  flush = false,
}: MarketplaceProductRailProps) {
  const { perPage, offset, canSlide, prev, next } = useMarketplaceSlide(
    products.length,
  );
  const reduceMotion = useReducedMotion();

  return (
    <section aria-labelledby={id} aria-roledescription="carousel">
      <div
        className={
          flush ? undefined : "mx-auto max-w-marketplace px-4 pb-10 md:px-6"
        }
      >
        <div className="flex items-center justify-between gap-4">
          <motion.h2
            id={id}
            className="text-base font-medium tracking-[-0.03em] md:text-2xl"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={marketplaceViewport}
            transition={{ duration: 0.55, ease }}
          >
            {title}
          </motion.h2>
          {canSlide ? (
            <motion.div
              className="flex shrink-0 items-center gap-1.5 md:gap-2"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={marketplaceViewport}
              transition={{ duration: 0.5, delay: 0.08, ease }}
            >
              <button
                type="button"
                aria-label={`Previous ${title}`}
                className={arrowClassName}
                onClick={prev}
              >
                <CaretLeft className="size-2.5 md:size-4" weight="bold" />
              </button>
              <button
                type="button"
                aria-label={`Next ${title}`}
                className={arrowClassName}
                onClick={next}
              >
                <CaretRight className="size-2.5 md:size-4" weight="bold" />
              </button>
            </motion.div>
          ) : null}
        </div>
        {error ? (
          <p className="mt-4 text-sm text-muted-foreground">{error}</p>
        ) : loading ? (
          <div className="mt-4 overflow-hidden" aria-busy="true">
            <p className="sr-only">Loading listings</p>
            <div className="flex w-full gap-x-5">
              {Array.from({ length: perPage }, (_, index) => (
                <div
                  key={index}
                  className="min-w-0"
                  style={marketplaceSlideItemStyle(perPage, gap)}
                >
                  <MarketplaceProductCardSkeleton />
                </div>
              ))}
            </div>
          </div>
        ) : products.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            No listings to show yet.
          </p>
        ) : (
        <div className="mt-4 overflow-hidden">
          <div
            className="flex w-full gap-x-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={marketplaceSlideStyle(offset, perPage, gap)}
          >
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                className="min-w-0"
                style={marketplaceSlideItemStyle(perPage, gap)}
                initial={
                  reduceMotion || index >= perPage
                    ? false
                    : { opacity: 0, scale: 0.96 }
                }
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={marketplaceViewport}
                transition={{
                  duration: 0.5,
                  delay: 0.06 + (index % perPage) * 0.05,
                  ease,
                }}
              >
                <MarketplaceProductCard product={product} />
              </motion.div>
            ))}
          </div>
        </div>
        )}
      </div>
    </section>
  );
}
