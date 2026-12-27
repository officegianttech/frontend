import { motion, useReducedMotion } from "motion/react";
import { useSearchParams } from "react-router-dom";
import { homeCategories, homeProducts } from "@/features/home/data";
import {
  MarketplaceProductCard,
  MarketplaceProductCardSkeleton,
} from "@/features/marketplace/components/marketplace-product-card";
import type { MarketplaceCardProduct } from "@/features/marketplace/lib/products";
import { toMarketplaceCardProduct } from "@/features/marketplace/lib/products";
import {
  ease,
  marketplaceViewport,
} from "@/features/marketplace/lib/motion";
import { useMarketplaceProducts } from "@/features/marketplace/services/products";

const sortTitles: Record<string, string> = {
  deals: "Deals",
  "best-sellers": "Best sellers",
  new: "New arrivals",
  brands: "Brands",
};

function previewCard(product: (typeof homeProducts)[number]): MarketplaceCardProduct {
  return {
    id: product.slug,
    name: product.name,
    detail: product.detail,
    price: product.price,
    image: null,
    categorySlug: product.categorySlug,
  };
}

export function MarketplaceCatalog() {
  const reduceMotion = useReducedMotion();
  const [params] = useSearchParams();
  const categorySlug = params.get("category");
  const sort = params.get("sort");
  const liveSort = sort === "new" || sort === "best-sellers";
  const liveQuery = useMarketplaceProducts(
    {
      sort: "newest",
      limit: 24,
    },
    { enabled: liveSort },
  );

  const category = homeCategories.find((item) => item.slug === categorySlug);
  const previewProducts = categorySlug
    ? homeProducts.filter((product) => product.categorySlug === categorySlug)
    : homeProducts;

  const products: MarketplaceCardProduct[] = liveSort
    ? (liveQuery.data?.items ?? []).map(toMarketplaceCardProduct)
    : previewProducts.map(previewCard);

  const title = categorySlug
    ? (category?.name ?? "Category")
    : (sort && sortTitles[sort]) || "All supplies";

  const loading = liveSort && liveQuery.isPending;
  const error = liveSort && liveQuery.isError;
  const countLabel =
    products.length === 1 ? "1 product" : `${products.length} products`;

  return (
    <section className="mx-auto max-w-marketplace px-4 py-6 md:px-6">
      <h1 className="text-lg font-medium tracking-[-0.03em] md:text-2xl">
        {title}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {loading
          ? "Loading listings…"
          : error
            ? "Could not load listings."
            : countLabel}
      </p>
      {loading ? (
        <div
          className="mt-4 grid grid-cols-2 gap-x-2.5 gap-y-5 sm:mt-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-5 xl:grid-cols-6"
          aria-busy="true"
        >
          {Array.from({ length: 12 }, (_, index) => (
            <MarketplaceProductCardSkeleton key={index} />
          ))}
        </div>
      ) : !error && products.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">
          Nothing in this category yet.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-x-2.5 gap-y-5 sm:mt-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-5 xl:grid-cols-6">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={marketplaceViewport}
              transition={{
                duration: 0.5,
                delay: 0.04 + index * 0.04,
                ease,
              }}
            >
              <MarketplaceProductCard product={product} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
