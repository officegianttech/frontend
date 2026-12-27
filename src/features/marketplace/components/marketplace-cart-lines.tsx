import { Minus, Plus, Trash } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import {
  homeCategories,
  marketplaceProductPath,
} from "@/features/home/data";
import { useMarketplaceCart } from "@/features/marketplace/context/cart-context";
import {
  formatCartMoney,
  lineTotal,
  type CartProduct,
  type ResolvedCartLine,
} from "@/features/marketplace/lib/cart";
import { ease } from "@/features/marketplace/lib/motion";
import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "cn";

function CartThumb({ product }: { product: CartProduct }) {
  const Icon = homeCategories.find(
    (category) => category.slug === product.categorySlug,
  )?.icon;

  return (
    <Link
      to={marketplaceProductPath(product.id)}
      className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-secondary sm:size-24 md:size-28 md:rounded-[12px]"
    >
      {product.image ? (
        <img
          src={product.image}
          alt=""
          className="max-h-[78%] max-w-[78%] object-contain"
        />
      ) : Icon ? (
        <Icon className="size-8 text-primary md:size-10" weight="regular" />
      ) : null}
    </Link>
  );
}

function QuantityStepper({
  value,
  productName,
  onChange,
}: {
  value: number;
  productName: string;
  onChange: (next: number) => void;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="inline-flex h-8 items-center rounded-lg border border-border px-0.5 md:h-10 md:px-1"
      role="group"
      aria-label={`Quantity for ${productName}`}
    >
      <motion.button
        type="button"
        className="inline-flex size-6 cursor-pointer items-center justify-center text-navy disabled:opacity-40 md:size-8"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label={`Decrease ${productName}`}
        whileTap={reduceMotion ? undefined : { scale: 0.88 }}
      >
        <Minus className="size-2.5 md:size-3.5" weight="bold" />
      </motion.button>
      <span className="relative min-w-6 overflow-hidden text-center text-xs font-medium tabular-nums md:min-w-8 md:text-sm">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={value}
            className="block"
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
      <motion.button
        type="button"
        className="inline-flex size-6 cursor-pointer items-center justify-center text-navy disabled:opacity-40 md:size-8"
        onClick={() => onChange(value + 1)}
        disabled={value >= 99}
        aria-label={`Increase ${productName}`}
        whileTap={reduceMotion ? undefined : { scale: 0.88 }}
      >
        <Plus className="size-2.5 md:size-3.5" weight="bold" />
      </motion.button>
    </div>
  );
}

function CartLineRow({
  line,
  index,
}: {
  line: ResolvedCartLine;
  index: number;
}) {
  const reduceMotion = useReducedMotion();
  const { setQuantity, removeItem } = useMarketplaceCart();
  const { product } = line;
  const total = lineTotal(product.price, line.quantity);

  return (
    <motion.li
      layout
      className={cn(
        "origin-top py-4 first:pt-0 last:pb-0 md:py-5",
        index > 0 && "border-t border-border/60",
      )}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
      transition={{
        duration: 0.32,
        delay: reduceMotion ? 0 : Math.min(index * 0.045, 0.22),
        ease,
        layout: { duration: 0.28, ease },
      }}
    >
      <div className="flex gap-3 md:gap-4">
        <CartThumb product={product} />
        <div className="flex min-h-20 min-w-0 flex-1 flex-col justify-between gap-2.5 sm:min-h-24 md:min-h-28 md:gap-3">
          <div className="flex items-start justify-between gap-3 sm:gap-6">
            <div className="min-w-0 flex-1">
              <Link
                to={marketplaceProductPath(product.id)}
                className="block text-xs font-medium text-navy hover:text-primary md:text-base"
              >
                {product.name}
              </Link>
              <p className="mt-0.5 truncate text-[11px] text-muted-foreground md:mt-1 md:text-sm">
                {product.categoryName}
              </p>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={total}
                className="shrink-0 text-xs font-semibold tabular-nums tracking-[-0.02em] text-navy md:text-base"
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease }}
              >
                {formatCartMoney(total)}
              </motion.p>
            </AnimatePresence>
          </div>
          <div className="flex flex-row-reverse items-center justify-end gap-3 md:flex-row md:justify-between">
            <button
              type="button"
              onClick={() => removeItem(product.id)}
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-destructive md:gap-1.5 md:text-sm"
            >
              <Trash className="size-3 md:size-4" weight="regular" />
              Remove
            </button>
            <QuantityStepper
              value={line.quantity}
              productName={product.name}
              onChange={(next) => setQuantity(product.id, next)}
            />
          </div>
        </div>
      </div>
    </motion.li>
  );
}

export function MarketplaceCartLines() {
  const reduceMotion = useReducedMotion();
  const { lines } = useMarketplaceCart();

  if (lines.length === 0) {
    return (
      <motion.div
        className="flex flex-col items-start rounded-[10px] border border-dashed border-border px-4 py-10 md:rounded-[12px] md:px-6 md:py-14"
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease }}
      >
        <p className="text-sm font-medium text-navy md:text-base">Your cart is empty</p>
        <p className="mt-2 max-w-sm text-xs leading-5 text-navy/80 md:text-sm md:leading-6">
          Browse the shop and add what you need. Your basket is saved on this
          device until you check out.
        </p>
        <Link
          to="/"
          className={cn(
            buttonVariants(),
            "mt-4 px-5 md:mt-5",
          )}
        >
          Continue shopping
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease }}
      layout
    >
      <ul>
        <AnimatePresence initial={false} mode="popLayout">
          {lines.map((line, index) => (
            <CartLineRow key={line.slug} line={line} index={index} />
          ))}
        </AnimatePresence>
      </ul>
    </motion.section>
  );
}
