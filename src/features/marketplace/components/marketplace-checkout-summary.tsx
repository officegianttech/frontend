import { CircleNotch } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { marketplaceProductPath } from "@/features/home/data";
import { CHECKOUT_FORM_ID } from "@/features/marketplace/components/marketplace-checkout-form";
import { useMarketplaceCart } from "@/features/marketplace/context/cart-context";
import {
  cartVat,
  formatCartMoney,
  VAT_RATE,
} from "@/features/marketplace/lib/cart";
import { ease } from "@/features/marketplace/lib/motion";
import { Button } from "@/shared/components/ui/button";

export function MarketplaceCheckoutSummary({
  paying = false,
}: {
  paying?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const { lines, subtotal, shipping } = useMarketplaceCart();
  const vatPercent = Math.round(VAT_RATE * 1000) / 10;
  const vat = cartVat(subtotal);
  const total = subtotal + vat + shipping;

  return (
    <motion.aside
      className="rounded-[12px] border border-border bg-white p-5 lg:sticky lg:top-32"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.1, ease }}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-medium tracking-[-0.03em] text-navy">
          Order summary
        </h2>
        <Link
          to="/marketplace/cart"
          className="text-sm font-medium text-primary hover:text-primary/80"
        >
          Edit cart
        </Link>
      </div>
      <ul className="mt-5 space-y-4">
        {lines.map((line) => (
          <li key={line.slug} className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link
                to={marketplaceProductPath(line.slug)}
                className="block truncate text-sm font-medium text-navy hover:text-primary"
              >
                {line.product.name}
              </Link>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                Quantity : {line.quantity}
                {/* <span className="text-border"> · </span>
                {formatCartMoney(line.product.price)} */}
              </p>
            </div>
            <p className="shrink-0 text-sm font-semibold tabular-nums text-navy">
              {formatCartMoney(line.product.price * line.quantity)}
            </p>
          </li>
        ))}
      </ul>
      <dl className="mt-5 space-y-4 border-t border-border pt-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="font-semibold text-navy">{formatCartMoney(subtotal)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Shipping</dt>
          <dd className="font-semibold text-navy">{formatCartMoney(shipping)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">VAT ({vatPercent}%)</dt>
          <dd className="font-semibold text-navy">{formatCartMoney(vat)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
          <dt className="font-semibold text-navy">Total</dt>
          <dd className="text-base font-semibold tabular-nums text-navy">
            {formatCartMoney(total)}
          </dd>
        </div>
      </dl>
      <Button
        type="submit"
        form={CHECKOUT_FORM_ID}
        disabled={paying}
        className="mt-5 h-12 w-full cursor-pointer rounded-[12px] text-base"
      >
        {paying ? (
          <CircleNotch className="size-5 animate-spin" weight="bold" />
        ) : (
          "Checkout"
        )}
      </Button>
    </motion.aside>
  );
}
