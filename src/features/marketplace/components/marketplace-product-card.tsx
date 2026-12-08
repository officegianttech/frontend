import { Heart } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import {
  homeCategories,
  marketplaceProductPath,
} from "@/features/home/data";
import type { MarketplaceCardProduct } from "@/features/marketplace/lib/products";
import {
  placeholderRating,
  RatingStars,
} from "@/features/marketplace/lib/rating";
import { cn } from "cn";

type MarketplaceProductCardProps = {
  product: MarketplaceCardProduct;
  className?: string;
};

export function MarketplaceProductCard({
  product,
  className,
}: MarketplaceProductCardProps) {
  const Icon = homeCategories.find(
    (category) => category.slug === product.categorySlug,
  )?.icon;
  const to = marketplaceProductPath(product.id);
  const rating = placeholderRating(product.id);
  const title = product.detail
    ? `${product.name}, ${product.detail}`
    : product.name;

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
        <button
          type="button"
          aria-label={`Save ${product.name} to favourites`}
          className="absolute top-2 right-2 inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-navy/15 bg-white text-navy transition-colors duration-300 hover:bg-secondary"
        >
          <Heart className="size-4" weight="regular" />
        </button>
      </div>
      <Link to={to} className="mt-3">
        <h3 className="text-[15px] leading-6 font-medium text-navy transition-colors duration-300 group-hover:text-primary">
          {title}
        </h3>
      </Link>
      <p
        className="mt-1.5 flex items-center gap-1.5 text-sm font-medium tabular-nums text-navy"
        aria-label={`Rated ${rating.toFixed(1)} out of 5`}
      >
        <RatingStars value={rating} />
        <span>{rating.toFixed(1)}</span>
      </p>
      <p className="mt-2 text-sm font-semibold tabular-nums tracking-[-0.02em]">
        NGN {product.price.toLocaleString("en-NG")}
      </p>
    </article>
  );
}
