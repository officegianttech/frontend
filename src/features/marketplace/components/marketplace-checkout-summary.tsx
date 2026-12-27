import { CircleNotch } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { marketplaceProductPath } from "@/features/home/data";
import { CHECKOUT_FORM_ID } from "@/features/marketplace/components/marketplace-checkout-form";
import { useMarketplaceCart } from "@/features/marketplace/context/cart-context";
import { formatCartMoney, VAT_RATE } from "@/features/marketplace/lib/cart";
import { ease } from "@/features/marketplace/lib/motion";
import { Button } from "@/shared/components/ui/button";

export function MarketplaceCheckoutSummary({
  paying = false,
}: {
  paying?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const { lines, subtotal, discount, vat, shipping, total, coupon } =
    useMarketplaceCart();
  const vatPercent = Math.round(VAT_RATE * 1000) / 10;

  return (
    <motion.aside
      className="border-t border-border bg-white pt-5 md:rounded-[12px] md:border md:border-border md:p-5 lg:sticky lg:top-32"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.1, ease }}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium tracking-[-0.03em] text-navy md:text-lg">
          Order summary
        </h2>
        <Link
          to="/cart"
          className="text-xs font-medium text-primary hover:text-primary/80 md:text-sm"
        >
          Edit cart
        </Link>
      </div>
      <ul className="mt-4 space-y-4 md:mt-5">
        {lines.map((line) => (
          <li key={line.slug} className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link
                to={marketplaceProductPath(line.slug)}
                className="block truncate text-xs font-medium text-navy hover:text-primary md:text-sm"
              >
                {line.product.name}
              </Link>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Quantity : {line.quantity}
              </p>
            </div>
            <p className="shrink-0 text-xs font-medium tabular-nums text-navy md:text-sm">
              {formatCartMoney(line.product.price * line.quantity)}
            </p>
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-4 border-dashed border-t border-border pt-3 text-xs md:mt-5 md:pt-4 md:text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-navy">Subtotal</dt>
          <dd className="font-medium text-navy">{formatCartMoney(subtotal)}</dd>
        </div>
        {discount > 0 && coupon ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-navy">
              Discount
              <span className="text-border"> · </span>
              <span className="font-medium text-navy">{coupon.code}</span>
            </dt>
            <dd className="font-medium text-primary">
              −{formatCartMoney(discount)}
            </dd>
          </div>
        ) : null}
        <div className="flex items-center justify-between gap-3">
          <dt className="text-navy">Shipping</dt>
          <dd className="font-medium text-navy">{formatCartMoney(shipping)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-navy">VAT ({vatPercent}%)</dt>
          <dd className="font-medium text-navy">{formatCartMoney(vat)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3 border-dashed border-t border-border pt-3">
          <dt className="font-medium text-navy">Total</dt>
          <dd className="text-xs font-semibold tabular-nums text-navy md:text-sm">
            {formatCartMoney(total)}
          </dd>
        </div>
      </dl>
      <Button
        type="submit"
        form={CHECKOUT_FORM_ID}
        disabled={paying}
        className="mt-4 w-full md:mt-5"
      >
        {paying ? (
          <CircleNotch className="size-5 animate-spin" weight="bold" />
        ) : (
          "Pay now"
        )}
      </Button>
    </motion.aside>
  );
}
