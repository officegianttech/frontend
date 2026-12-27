import { motion, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  getHomeProduct,
  homeCategories,
  marketplacePath,
  relatedHomeProducts,
  rememberHomeProduct,
} from "@/features/home/data";
import { MarketplaceLayout } from "@/features/marketplace/components/marketplace-layout";
import { MarketplaceProductBuyBox } from "@/features/marketplace/components/marketplace-product-buy-box";
import { MarketplaceProductGallery } from "@/features/marketplace/components/marketplace-product-gallery";
import { MarketplaceProductTabs } from "@/features/marketplace/components/marketplace-product-tabs";
import { ease } from "@/features/marketplace/lib/motion";
import type { MarketplaceCardProduct } from "@/features/marketplace/lib/products";
import {
  marketplaceProductIdPattern,
  toCartProduct,
  toHomeProduct,
  toMarketplaceCardProduct,
} from "@/features/marketplace/lib/products";
import {
  useMarketplaceProduct,
  useMarketplaceProducts,
} from "@/features/marketplace/services/products";

function relatedPreviewCards(
  product: ReturnType<typeof getHomeProduct>,
): MarketplaceCardProduct[] {
  if (!product) {
    return [];
  }

  return relatedHomeProducts(product).map((item) => ({
    id: item.slug,
    name: item.name,
    detail: item.detail,
    price: item.price,
    image: null,
    categorySlug: item.categorySlug,
  }));
}

export function MarketplaceProductPage() {
  const { slug = "" } = useParams();
  const previewProduct = getHomeProduct(slug);
  const liveId = marketplaceProductIdPattern.test(slug) ? slug : "";
  const liveQuery = useMarketplaceProduct(liveId, {
    enabled: Boolean(liveId),
  });
  const relatedQuery = useMarketplaceProducts(
    { sort: "newest", limit: 18 },
    { enabled: Boolean(liveId) },
  );
  const reduceMotion = useReducedMotion();

  const liveProduct = liveQuery.data
    ? toHomeProduct(liveQuery.data)
    : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    if (liveProduct) {
      rememberHomeProduct(liveProduct);
    }
  }, [liveProduct]);

  const product = liveProduct ?? previewProduct;

  if (liveId && !product && liveQuery.isPending) {
    return (
      <MarketplaceLayout>
        <div className="mx-auto max-w-marketplace px-4 pt-4 pb-8 md:px-6 md:pt-6 md:pb-12">
          <p className="text-sm text-muted-foreground">Loading listing…</p>
        </div>
      </MarketplaceLayout>
    );
  }

  if (liveId && !product && liveQuery.isError) {
    return (
      <MarketplaceLayout>
        <div className="mx-auto max-w-marketplace px-4 pt-4 pb-8 md:px-6 md:pt-6 md:pb-12">
          <p className="text-sm text-muted-foreground">
            Could not load this listing.
          </p>
        </div>
      </MarketplaceLayout>
    );
  }

  if (!product) {
    return <Navigate to="/" replace />;
  }

  const Icon = homeCategories.find(
    (category) => category.slug === product.categorySlug,
  )?.icon;
  const related = liveId
    ? (relatedQuery.data?.items ?? [])
        .filter((item) => item.id !== product.slug)
        .map(toMarketplaceCardProduct)
    : relatedPreviewCards(product);

  return (
    <MarketplaceLayout>
      <div className="mx-auto max-w-marketplace px-4 pt-4 pb-8 md:px-6 md:pt-6 md:pb-16">
        <motion.nav
          aria-label="Breadcrumb"
          className="text-[11px] text-muted-foreground md:text-sm"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease }}
        >
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li>
              <Link to="/" className="transition-colors hover:text-navy">
                Marketplace
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link
                to={marketplacePath(product.categorySlug)}
                className="transition-colors hover:text-navy"
              >
                {product.categoryName}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="min-w-0 truncate text-navy font-medium">{product.name}</li>
          </ol>
        </motion.nav>
        <div className="mt-4 grid gap-6 md:mt-6 md:gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-12">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease }}
          >
            <MarketplaceProductGallery
              categorySlug={product.categorySlug}
              Icon={Icon}
              images={liveQuery.data?.images}
            />
          </motion.div>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease }}
          >
            <MarketplaceProductBuyBox
              key={product.slug}
              product={product}
              sku={liveQuery.data?.sku}
              description={liveQuery.data?.description}
              cartItem={
                liveQuery.data ? toCartProduct(liveQuery.data) : null
              }
            />
          </motion.div>
        </div>
        <MarketplaceProductTabs
          key={product.slug}
          product={product}
          related={related}
          sku={liveQuery.data?.sku}
          description={liveQuery.data?.description}
        />
      </div>
    </MarketplaceLayout>
  );
}
