import { Check, CheckCircle } from "@phosphor-icons/react";
import { format } from "date-fns";
import { motion, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { marketplaceProductPath } from "@/features/home/data";
import { MarketplaceLayout } from "@/features/marketplace/components/marketplace-layout";
import { useMarketplaceCart } from "@/features/marketplace/context/cart-context";
import { formatCartMoney, VAT_RATE } from "@/features/marketplace/lib/cart";
import { ease } from "@/features/marketplace/lib/motion";
import {
  useMarketplaceCheckoutStatus,
  type MarketplacePaidOrder,
  type MarketplacePaidOrderLine,
} from "@/features/marketplace/services/checkout";
import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "cn";

export function MarketplaceCheckoutSuccessPage() {
  return (
    <MarketplaceLayout>
      <MarketplaceCheckoutSuccessContent />
    </MarketplaceLayout>
  );
}

function MarketplaceCheckoutSuccessContent() {
  const reduceMotion = useReducedMotion();
  const { clearCart } = useMarketplaceCart();
  const [params] = useSearchParams();
  const reference = params.get("reference")?.trim() || params.get("trxref")?.trim() || null;
  const checkout = useMarketplaceCheckoutStatus(reference);
  const order = checkout.data?.order ?? null;

  useEffect(() => {
    if (checkout.data?.status === "paid" && order) {
      clearCart();
    }
  }, [checkout.data?.status, order, clearCart]);

  if (!reference) {
    return <Navigate to="/marketplace/cart" replace />;
  }

  if (checkout.isError) {
    return (
      <div className="mx-auto max-w-xl px-4 pt-16 pb-16 md:px-6">
        <h1 className="text-2xl font-medium tracking-[-0.03em] text-navy">
          We could not find this payment
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          If you were charged, contact support with your payment reference.
        </p>
        <Link
          to="/marketplace/checkout"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "mt-8 h-12 w-full cursor-pointer rounded-[12px] text-sm text-navy",
          )}
        >
          Return to checkout
        </Link>
      </div>
    );
  }

  if (checkout.data?.status === "failed" || checkout.data?.status === "expired") {
    return (
      <div className="mx-auto max-w-xl px-4 pt-16 pb-16 md:px-6">
        <h1 className="text-2xl font-medium tracking-[-0.03em] text-navy">
          Payment was not completed
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {checkout.data.failureReason ||
            "Your cart is still saved. You can try checkout again."}
        </p>
        <Link
          to="/marketplace/checkout"
          className={cn(
            buttonVariants(),
            "mt-8 h-12 w-full cursor-pointer rounded-[12px] text-sm",
          )}
        >
          Return to checkout
        </Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 pt-16 pb-16 md:px-6">
        <h1 className="text-2xl font-medium tracking-[-0.03em] text-navy">
          Confirming your payment
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This can take a few seconds. Do not close this page.
        </p>
      </div>
    );
  }

  const placedOn = format(new Date(order.placedAt), "d MMMM yyyy");

  return (
    <div className="mx-auto max-w-xl px-4 pt-16 pb-16 md:px-6">
      <motion.div
        className="text-center"
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease }}
      >
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Check className="size-7" weight="bold" />
        </span>
        <h1 className="mt-5 text-2xl font-medium tracking-[-0.03em] text-navy md:text-3xl">
          Thank you for your order!
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          We've received your order and it's currently being processed.
        </p>
      </motion.div>

      <motion.div
        className="mt-8 space-y-4"
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.08, ease }}
      >
        <OrderSummaryCard order={order} />
        <DeliveryCard order={order} />
        <StatusCard placedOn={placedOn} />
        <HelpCard />
        <Link
          to="/marketplace"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-12 w-full cursor-pointer rounded-[12px] text-sm text-navy",
          )}
        >
          Continue shopping
        </Link>
      </motion.div>
    </div>
  );
}

function OrderSummaryCard({ order }: { order: MarketplacePaidOrder }) {
  const vatPercent = Math.round(VAT_RATE * 1000) / 10;

  return (
    <section className="rounded-[12px] border border-border bg-white p-5">
      <h2 className="text-base font-medium tracking-[-0.03em] text-navy">
        Order summary
      </h2>
      <ul className="mt-4 space-y-4">
        {order.lines.map((line) => (
          <SummaryLine key={`${line.productId}-${line.sku}`} line={line} />
        ))}
      </ul>
      <dl className="mt-5 space-y-4 border-t border-border pt-4 text-sm">
        <Row label="Subtotal" value={formatCartMoney(order.subtotal)} />
        <Row label="Shipping" value={formatCartMoney(order.shipping)} />
        <Row label={`VAT (${vatPercent}%)`} value={formatCartMoney(order.vat)} />
        <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
          <dt className="font-semibold text-navy">Total</dt>
          <dd className="font-semibold tabular-nums text-navy">
            {formatCartMoney(order.total)}
          </dd>
        </div>
      </dl>
    </section>
  );
}

function SummaryLine({ line }: { line: MarketplacePaidOrderLine }) {
  const image = line.imageUrl || null;

  return (
    <li className="flex items-start gap-3">
      <Link
        to={marketplaceProductPath(line.productId)}
        className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-secondary"
      >
        {image ? (
          <img
            src={image}
            alt=""
            className="max-h-full max-w-full object-contain p-1.5"
          />
        ) : null}
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          to={marketplaceProductPath(line.productId)}
          className="block truncate text-sm font-medium text-navy hover:text-primary"
        >
          {line.name}
        </Link>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Quantity : {line.quantity}
        </p>
      </div>
      <p className="shrink-0 text-sm font-semibold tabular-nums text-navy">
        {formatCartMoney(line.lineTotal)}
      </p>
    </li>
  );
}

function DeliveryCard({ order }: { order: MarketplacePaidOrder }) {
  const address = [
    order.deliveryAddress.line1,
    order.deliveryAddress.city,
    order.deliveryAddress.state,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <section className="rounded-[12px] border border-border bg-white p-5">
      <h2 className="text-base font-medium tracking-[-0.03em] text-navy">
        Delivery details
      </h2>
      <div className="mt-2 flex gap-3">
        <div className="min-w-0 text-sm leading-6">
          <p className="text-muted-foreground">
            {order.buyer.firstName} {order.buyer.lastName}
            {order.buyer.company ? (
              <>
                <br />
                {order.buyer.company}
              </>
            ) : null}
            <br />
            {address}
            <br />
            {order.buyer.phone}
          </p>
          {order.notes ? (
            <p className="mt-2 text-muted-foreground">{order.notes}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function StatusCard({ placedOn }: { placedOn: string }) {
  const steps = [
    {
      id: "confirmed",
      title: "Order confirmed",
      detail: placedOn,
      state: "done" as const,
    },
    {
      id: "preparing",
      title: "Preparing",
      detail: "We'll get your items ready for dispatch.",
      state: "current" as const,
    },
    {
      id: "shipped",
      title: "Dispatched",
      detail: "Tracking details will follow by email.",
      state: "upcoming" as const,
    },
    {
      id: "delivered",
      title: "Delivered",
      detail: "We'll mark this when the order arrives.",
      state: "upcoming" as const,
    },
  ];

  return (
    <section className="rounded-[12px] border border-border bg-white p-5">
      <ol className="space-y-6">
        {steps.map((step, index) => (
          <li key={step.id} className="relative flex items-start gap-3">
            {index < steps.length - 1 ? (
              <span
                aria-hidden
                className="pointer-events-none absolute top-[calc(1.125rem+6px)] bottom-[calc(6px-1.125rem)] left-[7px] border-l-[1.5px] border-dotted border-border"
              />
            ) : null}
            <CheckCircle
              className={cn(
                "relative z-10 mt-0.5 size-4 shrink-0",
                step.state === "done" && "text-green-600",
                step.state === "current" && "text-green-600",
                step.state === "upcoming" && "text-muted-foreground/40",
              )}
              weight="fill"
            />
            <div className="min-w-0">
              <p
                className={cn(
                  "text-sm leading-5 font-medium",
                  step.state === "upcoming"
                    ? "text-muted-foreground"
                    : "text-navy",
                )}
              >
                {step.title}
              </p>
              <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground">
                {step.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function HelpCard() {
  return (
    <section className="rounded-[12px] border border-border bg-white p-5">
      <h2 className="text-base font-medium tracking-[-0.03em] text-navy">
        Need help with your order?
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        If you have any questions or need assistance with your order, please contact our customer support team at <a href="mailto:info@officegiant.app" className="text-primary underline underline-offset-2">info@officegiant.app</a>.
      </p>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold text-navy">{value}</dd>
    </div>
  );
}
