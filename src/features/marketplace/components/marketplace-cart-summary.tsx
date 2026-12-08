import { CaretDoubleRightIcon, CaretDown, Tag, X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { loginPath } from "@/features/auth/components/auth-guard";
import { useCurrentSession } from "@/features/auth/services";
import { useMarketplaceCart } from "@/features/marketplace/context/cart-context";
import { formatCartMoney, VAT_RATE } from "@/features/marketplace/lib/cart";
import { ease } from "@/features/marketplace/lib/motion";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { cn } from "cn";

function AnimatedMoney({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <span className={cn("relative inline-flex overflow-hidden", className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={value}
          className="block tabular-nums"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease }}
        >
          {formatCartMoney(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function MarketplaceCartSummary() {
  const reduceMotion = useReducedMotion();
  const {
    itemCount,
    subtotal,
    discount,
    vat,
    shipping,
    total,
    coupon,
    applyCoupon,
    removeCoupon,
  } = useMarketplaceCart();
  const session = useCurrentSession();
  const signedIn = Boolean(session.data?.user);
  const empty = itemCount === 0;
  const checkoutLocked = empty || session.isPending;
  const vatPercent = Math.round(VAT_RATE * 1000) / 10;
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponDraft, setCouponDraft] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);

  function handleApplyCoupon(event: FormEvent) {
    event.preventDefault();
    const result = applyCoupon(couponDraft);
    if (!result.ok) {
      setCouponError(result.message);
      return;
    }

    setCouponError(null);
    setCouponDraft("");
    setCouponOpen(false);
  }

  return (
    <motion.aside
      className="rounded-[12px] border border-border bg-white p-5 lg:sticky lg:top-32"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.1, ease }}
    >
      <h2 className="text-lg font-medium tracking-[-0.03em] text-navy">
        Order summary
      </h2>
      <dl className="mt-5 space-y-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="font-semibold text-navy">
            <AnimatedMoney value={subtotal} />
          </dd>
        </div>
        {discount > 0 && coupon ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">
              Discount
              <span className="text-border"> · </span>
              <span className="font-medium text-navy">{coupon.code}</span>
            </dt>
            <dd className="font-semibold text-primary">
              −
              <AnimatedMoney value={discount} />
            </dd>
          </div>
        ) : null}
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Shipping</dt>
          <dd className="font-semibold text-navy">
            <AnimatedMoney value={shipping} />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">VAT ({vatPercent}%)</dt>
          <dd className="font-semibold text-navy">
            <AnimatedMoney value={vat} />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
          <dt className="font-semibold text-navy">Total</dt>
          <dd className="text-base font-semibold tabular-nums text-navy">
            <AnimatedMoney value={total} />
          </dd>
        </div>
      </dl>
      <div className="mt-5 border-t border-border pt-4">
        {coupon ? (
          <div className="flex items-center justify-between gap-3 rounded-[12px] bg-secondary px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <Tag className="size-4 shrink-0 text-primary" weight="fill" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-navy">
                  {coupon.code}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {coupon.label} applied
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={removeCoupon}
              className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-navy/60 transition-colors hover:bg-white hover:text-navy"
              aria-label="Remove coupon"
            >
              <X className="size-3.5" weight="bold" />
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              disabled={empty}
              onClick={() => setCouponOpen((open) => !open)}
              className="flex w-full cursor-pointer items-center justify-between gap-2 text-sm font-semibold text-navy disabled:cursor-not-allowed disabled:opacity-50"
              aria-expanded={couponOpen}
            >
              <span className="inline-flex items-center gap-2">
                {/* <Tag className="size-4" weight="regular" /> */}
                Add coupon code
              </span>
              <CaretDown
                className={cn(
                  "size-3.5 text-muted-foreground transition-transform duration-200",
                  couponOpen && "rotate-180",
                )}
                weight="bold"
              />
            </button>
            <AnimatePresence initial={false}>
              {couponOpen ? (
                <motion.form
                  onSubmit={handleApplyCoupon}
                  className="mt-3 space-y-2 overflow-hidden"
                  initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={
                    reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }
                  }
                  transition={{ duration: 0.22, ease }}
                >
                  <div className="flex gap-2">
                    <Input
                      value={couponDraft}
                      onChange={(event) => {
                        setCouponDraft(event.target.value);
                        if (couponError) {
                          setCouponError(null);
                        }
                      }}
                      placeholder="Enter code"
                      className="h-10 rounded-[12px] uppercase tracking-wide"
                      autoComplete="off"
                      spellCheck={false}
                      disabled={empty}
                      aria-invalid={Boolean(couponError)}
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      className="h-10 shrink-0 cursor-pointer rounded-[12px] px-3"
                      disabled={empty || !couponDraft.trim()}
                    >
                      Apply
                    </Button>
                  </div>
                  {couponError ? (
                    <p className="text-xs text-destructive">{couponError}</p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Try OGSAVE10 or OFFICE5K
                    </p>
                  )}
                </motion.form>
              ) : null}
            </AnimatePresence>
          </>
        )}
      </div>
      <motion.div
        className="mt-5"
        whileTap={reduceMotion || checkoutLocked ? undefined : { scale: 0.97 }}
      >
        {checkoutLocked ? (
          <Button
            type="button"
            className="h-12 w-full rounded-[12px] text-base"
            disabled
          >
            Check out
          </Button>
        ) : (
          <Link
            to={
              signedIn
                ? "/marketplace/checkout"
                : loginPath("/marketplace/checkout")
            }
            className={cn(
              buttonVariants(),
              "h-12 w-full cursor-pointer rounded-[12px] text-base",
            )}
            aria-label={signedIn ? "Check out" : "Sign in to check out"}
          >
            Check out
          </Link>
        )}
      </motion.div>
      <Link
        to="/marketplace"
        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80"
      >
        Continue shopping
        <CaretDoubleRightIcon className="size-3.5 shrink-0 mt-1" weight="bold" />
      </Link>
    </motion.aside>
  );
}
