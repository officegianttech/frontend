import { Check, Heart, ShoppingCartSimple } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  homeCategories,
  marketplaceProductPath,
} from "@/features/home/data";
import { useMarketplaceCart } from "@/features/marketplace/context/cart-context";
import type { CartProduct } from "@/features/marketplace/lib/cart";
import type { MarketplaceCardProduct } from "@/features/marketplace/lib/products";
import {
  placeholderRating,
  RatingStars,
} from "@/features/marketplace/lib/rating";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "cn";

type MarketplaceProductCardProps = {
  product: MarketplaceCardProduct;
  className?: string;
};

const cardActionClassName =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-white text-navy transition-colors duration-300 hover:bg-secondary";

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
  const [added, setAdded] = useState(false);
  const to = marketplaceProductPath(product.id);
  const rating = placeholderRating(product.id);
  const title = product.detail
    ? `${product.name}, ${product.detail}`
    : product.name;

  useEffect(() => {
    if (!added) return;
    const timeout = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(timeout);
  }, [added]);

  return (
    <article className={cn("group flex flex-col", className)}>
      <div className="relative">
        <Link
          to={to}
          aria-label={product.name}
          className="flex aspect-square items-center justify-center overflow-hidden rounded-[12px] bg-secondary text-primary"
        >
          {product.image ? (
            <img
              src={product.image}
              alt=""
              className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            />
          ) : Icon ? (
            <Icon
              className="size-10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
              weight="regular"
            />
          ) : null}
        </Link>
        <div className="absolute top-2 right-2 flex flex-col gap-1.5">
          <button
            type="button"
            aria-label={`Save ${product.name} to favourites`}
            className={cardActionClassName}
          >
            <Heart className="size-4" weight="regular" />
          </button>
          <button
            type="button"
            aria-label={
              added
                ? `${product.name} added to cart`
                : `Add ${product.name} to cart`
            }
            className={cn(
              cardActionClassName,
              added && "bg-primary text-white hover:bg-primary",
            )}
            onClick={() => {
              addItem(toCardCartProduct(product));
              setAdded(true);
              toast.success(`${product.name} added to cart`);
            }}
          >
            {added ? (
              <Check className="size-4" weight="bold" />
            ) : (
              <ShoppingCartSimple className="size-4" weight="regular" />
            )}
          </button>
        </div>
      </div>
      <Link to={to} className="mt-3">
        <h3 className="line-clamp-2 text-sm leading-5 font-medium text-navy underline-offset-2 group-hover:underline">
          {title}
        </h3>
      </Link>
      <p
        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium tabular-nums text-navy md:text-sm"
        aria-label={`Rated ${rating.toFixed(1)} out of 5`}
      >
        <RatingStars value={rating} />
        <span>{rating.toFixed(1)}</span>
      </p>
      <p className="mt-1.5 text-sm font-semibold tabular-nums tracking-[-0.02em]">
        NGN {product.price.toLocaleString("en-NG")}
      </p>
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
      <Skeleton className="aspect-square rounded-[12px] motion-reduce:animate-none" />
      <Skeleton className="mt-3 h-6 w-[80%] rounded-[6px] motion-reduce:animate-none" />
      <Skeleton className="mt-1.5 h-4 w-24 rounded-[6px] motion-reduce:animate-none" />
      <Skeleton className="mt-2 h-4 w-28 rounded-[6px] motion-reduce:animate-none" />
    </div>
  );
}
