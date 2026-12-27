import { Check } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  homeCategories,
  marketplaceProductPath,
} from "@/features/home/data";
import { useMarketplaceCart } from "@/features/marketplace/context/cart-context";
import type { CartProduct } from "@/features/marketplace/lib/cart";
import { ease } from "@/features/marketplace/lib/motion";
import type { MarketplaceCardProduct } from "@/features/marketplace/lib/products";
import {
  placeholderRating,
  RatingStars,
} from "@/features/marketplace/lib/rating";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "cn";

type MarketplaceProductCardProps = {
  product: MarketplaceCardProduct;
  className?: string;
};

function AddToCartLabel({
  added,
  reduceMotion,
  iconClassName,
  gapClassName,
}: {
  added: boolean;
  reduceMotion: boolean | null;
  iconClassName: string;
  gapClassName: string;
}) {
  const labelTransition = { duration: reduceMotion ? 0.12 : 0.22, ease };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {added ? (
        <motion.span
          key="added"
          className={cn("inline-flex items-center", gapClassName)}
          initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.92 }}
          transition={labelTransition}
        >
          <Check className={iconClassName} weight="bold" />
          Added
        </motion.span>
      ) : (
        <motion.span
          key="idle"
          className="inline-flex items-center"
          initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.92 }}
          transition={labelTransition}
        >
          Add to cart
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function toCardCartProduct(product: MarketplaceCardProduct): CartProduct {
  const categorySlug = product.categorySlug ?? "supplies";
  const categoryName =
    homeCategories.find((category) => category.slug === categorySlug)?.name ??
    "Marketplace";

  return {
    id: product.id,
    name: product.name,
    detail: product.detail,
    price: product.price,
    image: product.image,
    categorySlug,
    categoryName,
  };
}

export function MarketplaceProductCard({
  product,
  className,
}: MarketplaceProductCardProps) {
  const Icon = homeCategories.find(
    (category) => category.slug === product.categorySlug,
  )?.icon;
  const { addItem } = useMarketplaceCart();
  const reduceMotion = useReducedMotion();
  const [added, setAdded] = useState(false);
  const to = marketplaceProductPath(product.id);
  const rating = placeholderRating(product.id);
  const title = product.name;

  useEffect(() => {
    if (!added) return;
    const timeout = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(timeout);
  }, [added]);

  function addToCart() {
    addItem(toCardCartProduct(product));
    setAdded(true);
    toast.success(`${product.name} added to cart`);
  }

  return (
    <article className={cn("group flex flex-col", className)}>
      <div className="relative overflow-hidden rounded-[10px] md:rounded-[12px]">
        <Link
          to={to}
          aria-label={product.name}
          className="flex aspect-square items-center justify-center bg-secondary text-primary"
        >
          {product.image ? (
            <img
              src={product.image}
              alt=""
              className="max-h-[72%] max-w-[72%] object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 md:max-h-[78%] md:max-w-[78%]"
            />
          ) : Icon ? (
            <Icon
              className="size-8 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 md:size-10"
              weight="regular"
            />
          ) : null}
        </Link>
        <Button
          type="button"
          aria-label={
            added
              ? `${product.name} added to cart`
              : `Add ${product.name} to cart`
          }
          className={cn(
            "pointer-events-none absolute bottom-3 left-1/2 z-10 hidden h-9 w-auto -translate-x-1/2 cursor-pointer overflow-hidden px-4 opacity-0 transition-opacity duration-300 [@media(hover:hover)]:flex group-hover:pointer-events-auto group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100",
            added && "bg-primary text-white hover:bg-primary",
          )}
          onClick={addToCart}
        >
          <motion.span
            layout
            className="relative inline-flex items-center justify-center"
            transition={{ duration: reduceMotion ? 0.12 : 0.28, ease }}
          >
            <AddToCartLabel
              added={added}
              reduceMotion={reduceMotion}
              iconClassName="size-4"
              gapClassName="gap-1.5"
            />
          </motion.span>
        </Button>
      </div>
      <Link to={to} className="mt-2 md:mt-3">
        <h3 className="line-clamp-2 text-xs leading-4 font-medium text-navy md:text-sm md:leading-5">
          {title}
        </h3>
      </Link>
      <p
        className="mt-1 flex items-center gap-1 text-[11px] font-medium tabular-nums text-navy md:mt-1.5 md:gap-1.5 md:text-xs lg:text-sm"
        aria-label={`Rated ${rating.toFixed(1)} out of 5`}
      >
        <RatingStars value={rating} className="size-3 md:size-3.5" />
        <span>{rating.toFixed(1)}</span>
      </p>
      <div className="mt-1 md:mt-1.5">
        <p className="text-[12px] font-semibold tabular-nums tracking-[-0.02em] text-navy md:text-[14px]">
          NGN {product.price.toLocaleString("en-NG")}
        </p>
        <Button
          type="button"
          aria-label={
            added
              ? `${product.name} added to cart`
              : `Add ${product.name} to cart`
          }
          className={cn(
            "mt-2 h-8 w-full cursor-pointer overflow-hidden rounded-lg px-2 text-xs font-medium md:hidden",
            added && "bg-primary text-white hover:bg-primary",
          )}
          onClick={addToCart}
        >
          <AddToCartLabel
            added={added}
            reduceMotion={reduceMotion}
            iconClassName="size-3.5"
            gapClassName="gap-1"
          />
        </Button>
      </div>
    </article>
  );
}

export function MarketplaceProductCardSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col", className)} aria-hidden>
      <Skeleton className="aspect-square rounded-[10px] motion-reduce:animate-none md:rounded-[12px]" />
      <Skeleton className="mt-2 h-4 w-[80%] rounded-[6px] motion-reduce:animate-none md:mt-3 md:h-6" />
      <Skeleton className="mt-1 h-3 w-20 rounded-[6px] motion-reduce:animate-none md:mt-1.5 md:h-4 md:w-24" />
      <div className="mt-1 md:mt-2">
        <Skeleton className="h-3.5 w-24 rounded-[6px] motion-reduce:animate-none md:h-4 md:w-28" />
        <Skeleton className="mt-2 h-8 w-full rounded-lg motion-reduce:animate-none md:hidden" />
      </div>
    </div>
  );
}
