import {
  ArrowsLeftRight,
  Check,
  FileText,
  Heart,
  Minus,
  Plus,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { HomeProduct } from "@/features/home/data";
import { useMarketplaceCart } from "@/features/marketplace/context/cart-context";
import type { CartProduct } from "@/features/marketplace/lib/cart";
import { ease } from "@/features/marketplace/lib/motion";
import {
  placeholderRating,
  RatingStars,
} from "@/features/marketplace/lib/rating";
import { Button } from "@/shared/components/ui/button";
import { cn } from "cn";

type MarketplaceProductBuyBoxProps = {
  product: HomeProduct;
  sku?: string | null;
  description?: string | null;
  cartItem?: CartProduct | null;
};

const actionClassName =
  "inline-flex flex-1 cursor-pointer items-center justify-center gap-2 py-3 text-sm text-navy transition-colors hover:text-primary";

export function MarketplaceProductBuyBox({
  product,
  sku,
  description,
  cartItem,
}: MarketplaceProductBuyBoxProps) {
  const rating = placeholderRating(product.slug);
  const reduceMotion = useReducedMotion();
  const item = {
    hidden: reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0.2 : 0.45, ease },
    },
  };
  const { addItem } = useMarketplaceCart();
  const [quantity, setQuantity] = useState(1);
  const [saved, setSaved] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [added, setAdded] = useState(false);

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: reduceMotion ? 0 : 0.07,
            delayChildren: reduceMotion ? 0 : 0.12,
          },
        },
      }}
    >
      <motion.h1
        variants={item}
        className="text-navy text-xl font-medium tracking-[-0.03em] md:text-3xl md:leading-10"
      >
        {product.name}
      </motion.h1>
      <motion.div
        variants={item}
        className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-navy"
      >
        <p
          className="flex items-center gap-2 font-medium tabular-nums"
          aria-label={`Rated ${rating.toFixed(1)} out of 5`}
        >
          <RatingStars value={rating} className="size-4" />
          <span>{rating.toFixed(1)}</span>
        </p>
        {sku ? (
          <>
            <span className="text-border" aria-hidden>
              |
            </span>
            <p className="text-muted-foreground">SKU: {sku}</p>
          </>
        ) : null}
      </motion.div>
      <motion.div variants={item} className="mt-5 border-t border-border" />
      <motion.p
        variants={item}
        className="mt-5 text-navy text-xl font-semibold tabular-nums tracking-[-0.03em] md:text-2xl"
      >
        NGN {product.price.toLocaleString("en-NG")}
      </motion.p>
      <motion.div
        variants={item}
        className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <div className="inline-flex h-12 shrink-0 items-center rounded-[12px] border border-border px-1">
          <motion.button
            type="button"
            aria-label="Decrease quantity"
            className="inline-flex size-10 cursor-pointer items-center justify-center text-navy disabled:opacity-40"
            disabled={quantity <= 1}
            whileTap={reduceMotion ? undefined : { scale: 0.88 }}
            onClick={() => setQuantity((current) => Math.max(1, current - 1))}
          >
            <Minus className="size-4" weight="bold" />
          </motion.button>
          <span className="relative min-w-8 overflow-hidden text-center text-base font-medium tabular-nums">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={quantity}
                className="block"
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease }}
              >
                {quantity}
              </motion.span>
            </AnimatePresence>
          </span>
          <motion.button
            type="button"
            aria-label="Increase quantity"
            className="inline-flex size-10 cursor-pointer items-center justify-center text-navy disabled:opacity-40"
            disabled={quantity >= 99}
            whileTap={reduceMotion ? undefined : { scale: 0.88 }}
            onClick={() => setQuantity((current) => Math.min(99, current + 1))}
          >
            <Plus className="size-4" weight="bold" />
          </motion.button>
        </div>
        <motion.div whileTap={reduceMotion ? undefined : { scale: 0.97 }}>
          <Button
            type="button"
            className="h-12 cursor-pointer rounded-[12px] px-8 text-base"
            disabled={!cartItem}
            aria-label={added ? "Added to cart" : "Add to cart"}
            onClick={() => {
              if (!cartItem) {
                return;
              }
              addItem(cartItem, quantity);
              setAdded(true);
              window.setTimeout(() => setAdded(false), 1600);
            }}
          >
            <span className="relative inline-flex min-w-28 items-center justify-center">
              <AnimatePresence mode="wait" initial={false}>
                {added ? (
                  <motion.span
                    key="added"
                    className="inline-flex"
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduceMotion ? undefined : { opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.18, ease }}
                  >
                    <Check className="size-5" weight="bold" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="idle"
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease }}
                  >
                    Add to cart
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </Button>
        </motion.div>
      </motion.div>
      <motion.div variants={item} className="mt-5">
        <h2 className="text-base font-medium tracking-[-0.03em] text-navy md:text-lg">
          About this product
        </h2>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-navy/80">
          {description?.trim() || "No description yet."}
        </p>
      </motion.div>
      <motion.div
        variants={item}
        className="mt-6 flex items-stretch border-y border-border"
      >
        <motion.button
          type="button"
          aria-pressed={saved}
          whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          onClick={() => setSaved((current) => !current)}
          className={cn(actionClassName, saved && "text-primary")}
        >
          <Heart className="size-4" weight={saved ? "fill" : "regular"} />
          Favourite
        </motion.button>
        <span className="w-px self-stretch bg-border" aria-hidden />
        <motion.button
          type="button"
          aria-pressed={comparing}
          whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          onClick={() => setComparing((current) => !current)}
          className={cn(actionClassName, comparing && "text-primary")}
        >
          <ArrowsLeftRight className="size-4" weight="regular" />
          Compare
        </motion.button>
        <span className="w-px self-stretch bg-border" aria-hidden />
        <Link to="/contact" className={actionClassName}>
          <FileText className="size-4" weight="regular" />
          Request quote
        </Link>
      </motion.div>
    </motion.div>
  );
}