import { Check, CheckCircle, CircleNotch } from "@phosphor-icons/react";
import { format } from "date-fns";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, type ReactNode } from "react";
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
  const reference =
    params.get("reference")?.trim() || params.get("trxref")?.trim() || null;
  const checkout = useMarketplaceCheckoutStatus(reference);
  const order = checkout.data?.order ?? null;

  useEffect(() => {
    if (checkout.data?.status === "paid" && order) {
      clearCart();
    }
  }, [checkout.data?.status, order, clearCart]);

  if (!reference) {
    return <Navigate to="/cart" replace />;
  }

  if (checkout.isError) {
    return (
      <StatusScreen
        title="We could not find this payment"
        body="If you were charged, contact support with your payment reference."
        action={
          <Link
            to="/checkout"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "w-full text-navy",
            )}
          >
            Return to checkout
          </Link>
        }
      />
    );
  }

  if (checkout.data?.status === "failed" || checkout.data?.status === "expired") {
    return (
      <StatusScreen
        title="Payment was not completed"
        body={
          checkout.data.failureReason ||
          "Your cart is still saved. You can try checkout again."
        }
        action={
          <Link to="/checkout" className={cn(buttonVariants(), "w-full")}>
            Return to checkout
          </Link>
        }
      />
    );
  }

  if (!order) {
    return (
      <StatusScreen
        icon={
          <CircleNotch
            className="size-7 animate-spin text-primary md:size-8"
            weight="regular"
          />
        }
        title="Loading..."
        body="Please wait while we confirm your transaction. This may take a few seconds."
      />
    );
  }

  const placedOn = format(new Date(order.placedAt), "d MMMM yyyy");

  return (
    <div className="mx-auto min-h-[100vh] w-full max-w-marketplace px-4 pt-5 pb-10 md:px-6 md:pt-10 md:pb-16">
      <motion.div
        className="text-center"
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease }}
      >
        <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary md:size-14">
          <Check className="size-5 md:size-7" weight="bold" />
        </span>
        <h1 className="mt-4 text-base font-medium tracking-[-0.03em] text-navy md:mt-5 md:text-xl">
          Thank you for your purchase
        </h1>
        <p className="mx-auto mt-2 text-xs leading-5 text-navy md:text-sm md:leading-6">
          {order.orderNumber}
        </p>
      </motion.div>

      <motion.div
        className="mt-5 lg:mt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(20rem,28rem)] lg:items-start lg:gap-12"
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.08, ease }}
      >
        <OrderSummaryCard order={order} />
        <div className="lg:space-y-4">
          <DeliveryCard order={order} />
          <StatusCard placedOn={placedOn} />
          <HelpCard />
          <Link
            to="/"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "mt-4 w-full text-navy lg:mt-0",
            )}
          >
            Continue shopping
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

function StatusScreen({
  icon,
  title,
  body,
  action,
}: {
  icon?: ReactNode;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-[90vh] w-full max-w-marketplace flex-col items-center justify-center px-4 py-12 text-center md:px-6">
      {icon ? <div className="mb-4">{icon}</div> : null}
      <h1 className="text-sm font-medium tracking-[-0.03em] text-navy md:text-2xl">
        {title}
      </h1>
      <p className="mt-2 max-w-[70%] text-xs leading-5 text-muted-foreground md:text-sm md:leading-6">
        {body}
      </p>
      {action ? <div className="mt-6 w-full max-w-xs">{action}</div> : null}
    </div>
  );
}

function OrderSummaryCard({ order }: { order: MarketplacePaidOrder }) {
  const vatPercent = Math.round(VAT_RATE * 1000) / 10;

  return (
    <section className={sectionClassName}>
      <h2 className="text-sm font-medium tracking-[-0.03em] text-navy md:text-base">
        Order summary
      </h2>
      <ul className="mt-4 space-y-3.5 md:space-y-4">
        {order.lines.map((line) => (
          <SummaryLine key={`${line.productId}-${line.sku}`} line={line} />
        ))}
      </ul>
      <dl className="mt-4 space-y-3.5 border-dashed border-t border-border pt-3 text-[13px] md:mt-5 md:space-y-4 md:pt-4 md:text-sm">
        <Row label="Subtotal" value={formatCartMoney(order.subtotal)} />
        <Row label="Shipping" value={formatCartMoney(order.shipping)} />
        <Row label={`VAT (${vatPercent}%)`} value={formatCartMoney(order.vat)} />
        <div className="flex items-center justify-between gap-3 border-dashed border-t border-border pt-3">
          <dt className="font-semibold text-navy text-xs md:text-sm">Total</dt>
          <dd className="font-semibold tabular-nums text-navy text-xs md:text-sm">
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
        className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-secondary md:size-14 md:rounded-[10px]"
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
        <div className="flex items-start justify-between gap-3">
          <Link
            to={marketplaceProductPath(line.productId)}
            className="min-w-0 text-[13px] leading-5 font-medium text-navy hover:text-primary md:text-sm"
          >
            <span className="line-clamp-2">{line.name}</span>
          </Link>
          <p className="shrink-0 text-xs leading-5 font-semibold tabular-nums text-navy md:text-sm">
            {formatCartMoney(line.lineTotal)}
          </p>
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground md:text-[13px]">
          Quantity: {line.quantity}
        </p>
      </div>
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
    <section className={sectionClassName}>
      <h2 className="text-sm font-medium tracking-[-0.03em] text-navy md:text-base">
        Delivery details
      </h2>
      <p className="mt-2 text-xs leading-5 break-words text-navy md:text-sm md:leading-6">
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
        <p className="mt-2 text-xs leading-5 text-navy md:text-sm md:leading-6">
          {order.notes}
        </p>
      ) : null}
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
      detail: "We will get your items ready for dispatch.",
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
      detail: "We will mark this when the order arrives.",
      state: "upcoming" as const,
    },
  ];

  return (
    <section className={sectionClassName}>
      <ol className="space-y-4 md:space-y-6">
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
                  "text-xs leading-5 font-medium md:text-sm",
                  step.state === "upcoming"
                    ? "text-muted-foreground"
                    : "text-navy",
                )}
              >
                {step.title}
              </p>
              <p className="mt-0.5 text-[11px] leading-5 text-navy/70 md:text-[13px]">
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
    <section className={sectionClassName}>
      <h2 className="text-sm font-medium tracking-[-0.03em] text-navy md:text-base">
        Need help with your order?
      </h2>
      <p className="mt-1.5 text-xs leading-5 text-muted-foreground md:text-sm md:leading-6">
        Questions about this order? Contact us at{" "}
        <a
          href="mailto:info@officegiant.app"
          className="text-primary underline-offset-2"
        >
          info@officegiant.app
        </a>
      </p>
    </section>
  );
}

const sectionClassName =
  "border-t border-border/50 py-4 md:rounded-[12px] md:border md:border-border md:p-5";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-xs text-muted-foreground md:text-sm">{label}</dt>
      <dd className="shrink-0 text-xs font-semibold tabular-nums text-navy md:text-sm">{value}</dd>
    </div>
  );
}
