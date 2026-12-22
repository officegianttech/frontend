import { CaretRightIcon, Check, CheckCircle, CopySimple } from "@phosphor-icons/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";
import { Controller, useForm, type FieldErrors } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { getAuthErrorMessage } from "@/features/auth/services";
import { marketplaceProductPath } from "@/features/home/data";
import { MarketplaceLayout } from "@/features/marketplace/components/marketplace-layout";
import { formatCartMoney, VAT_RATE } from "@/features/marketplace/lib/cart";
import { ease } from "@/features/marketplace/lib/motion";
import {
  trackMarketplaceOrderSchema,
  useTrackMarketplaceOrder,
  type TrackedMarketplaceOrder,
  type TrackedOrderCurrentStatus,
  type TrackMarketplaceOrderInput,
} from "@/features/marketplace/services/track-order";
import { Button } from "@/shared/components/ui/button";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { cn } from "cn";

const fieldClassName = "h-11 rounded-[12px] px-3";
const VAT_PERCENT = Math.round(VAT_RATE * 1000) / 10;

const STATUS_PILL: Record<TrackedOrderCurrentStatus, string> = {
  confirmed: "Confirmed",
  processing: "Processing",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function TrackOrdersPage() {
  return (
    <MarketplaceLayout>
      <TrackOrdersContent />
    </MarketplaceLayout>
  );
}

function TrackOrdersContent() {
  const reduceMotion = useReducedMotion();
  const trackOrder = useTrackMarketplaceOrder();
  const form = useForm<TrackMarketplaceOrderInput>({
    resolver: zodResolver(trackMarketplaceOrderSchema),
    defaultValues: {
      orderNumber: "",
      email: "",
    },
  });

  function onSubmit(values: TrackMarketplaceOrderInput) {
    trackOrder.mutate(values, {
      onError: (error) => {
        toast.error(
          getAuthErrorMessage(
            error,
            "We could not find an order with those details.",
          ),
        );
      },
    });
  }

  function onInvalid(errors: FieldErrors<TrackMarketplaceOrderInput>) {
    toast.error(
      errors.orderNumber?.message ??
        errors.email?.message ??
        "Check the order number and email.",
    );
  }

  const order = trackOrder.data;

  return (
    <div className="min-h-screen pb-12 md:pb-16">
      <motion.nav
        aria-label="Breadcrumb"
        className="mx-auto max-w-marketplace px-4 pt-6 text-sm text-navy md:px-6"
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
      >
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <Link
              to="/"
              className="transition-colors hover:text-navy"
            >
              Marketplace
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li className="text-navy">Track orders</li>
        </ol>
      </motion.nav>

      <div className="mx-auto max-w-4xl px-4 md:px-6">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease }}
      >
        <h1 className="mt-6 text-2xl font-medium tracking-[-0.03em] text-navy md:text-3xl">
          Track orders
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-navy">
          Enter your order number and the email used at checkout, then press Track
          order.
          <br />
          You'll find both on your receipt and in your confirmation email.
        </p>
      </motion.div>

      <motion.form
        className="mt-8 rounded-[12px] border border-border bg-white p-5"
        onSubmit={form.handleSubmit(onSubmit, onInvalid)}
        noValidate
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.06, ease }}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
          <Controller
            name="orderNumber"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="gap-1.5">
                <FieldLabel htmlFor="track-orderNumber" className="gap-1">
                  Order number
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </FieldLabel>
                <Input
                  {...field}
                  id="track-orderNumber"
                  placeholder="01234567890"
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={fieldState.invalid}
                  aria-required
                  className={fieldClassName}
                />
              </Field>
            )}
          />
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="gap-1.5">
                <FieldLabel htmlFor="track-email" className="gap-1">
                  Email
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </FieldLabel>
                <Input
                  {...field}
                  id="track-email"
                  type="email"
                  placeholder="you@email.com"
                  autoComplete="email"
                  aria-invalid={fieldState.invalid}
                  aria-required
                  className={fieldClassName}
                />
              </Field>
            )}
          />
          <Button
            type="submit"
            disabled={trackOrder.isPending}
            className="h-11 w-full cursor-pointer rounded-[12px] text-sm lg:min-w-36"
          >
            {trackOrder.isPending ? "Tracking…" : "Track order"}
          </Button>
        </div>
      </motion.form>

      {order ? (
      <motion.div
        className="mt-6 space-y-4"
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.1, ease }}
      >
        <OrderHeader order={order} />
        <ItemsCard order={order} />
        <div className="grid gap-4 md:grid-cols-2">
          <StatusCard order={order} />
          <SummaryCard order={order} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <DeliveryCard title="Shipping address">
            {order.buyerName}
            <br />
            {formatShippingLines(order)}
            <br />
            {order.deliveryAddress.phone || order.phone}
          </DeliveryCard>
          <DeliveryCard title="Order notes">
            {order.notes || "No notes"}
          </DeliveryCard>
        </div>
      </motion.div>
      ) : null}
      </div>
    </div>
  );
}

function formatShippingLines(order: TrackedMarketplaceOrder) {
  const { line1, line2, city, state } = order.deliveryAddress;
  const parts = [line1, line2].filter(Boolean);
  const haystack = parts.join(" ").toLowerCase();
  const cityAlreadyShown = Boolean(city && haystack.includes(city.toLowerCase()));
  const stateAlreadyShown = Boolean(
    state && haystack.includes(state.toLowerCase()),
  );
  const locality = [cityAlreadyShown ? "" : city, stateAlreadyShown ? "" : state]
    .filter(Boolean)
    .join(", ");
  if (locality) parts.push(locality);
  return parts.join(", ");
}

function OrderHeader({ order }: { order: TrackedMarketplaceOrder }) {
  const [copied, setCopied] = useState(false);
  const placedOn = format(new Date(order.placedAt), "d MMMM yyyy");

  async function copyOrderNumber() {
    try {
      await navigator.clipboard.writeText(order.orderNumber);
      setCopied(true);
      toast.success("Order number copied");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Could not copy the order number.");
    }
  }

  return (
    <section className="rounded-[12px] border border-border bg-white p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-medium tracking-[-0.03em] text-navy">
            Order number
          </h2>
          <div className="mt-2 flex items-center gap-1.5">
            <p className="text-lg font-medium tracking-[-0.03em] text-navy">
              {order.orderNumber}
            </p>
            <button
              type="button"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-navy transition-colors hover:bg-secondary"
              aria-label="Copy order number"
              onClick={() => void copyOrderNumber()}
            >
              {copied ? (
                <Check className="size-3.5 text-primary" weight="bold" />
              ) : (
                <CopySimple className="size-3.5" weight="regular" />
              )}
            </button>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1 text-sm font-medium text-navy">
          <span aria-hidden className="size-1.5 rounded-full bg-primary" />
          {STATUS_PILL[order.currentStatus]}
        </span>
      </div>
      <dl className="mt-5 grid gap-4 border-t border-border pt-4 sm:grid-cols-3">
        <div>
          <dt className="text-sm text-navy">Placed on</dt>
          <dd className="mt-1 text-sm font-medium text-navy">{placedOn}</dd>
        </div>
        <div>
          <dt className="text-sm text-navy">Paid by</dt>
          <dd className="mt-1 text-sm font-medium text-navy">
            {order.paidBy || "—"}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-navy">Total</dt>
          <dd className="mt-1 text-sm font-medium text-navy">
            {formatCartMoney(order.total)}
          </dd>
        </div>
      </dl>
    </section>
  );
}

function ItemsCard({ order }: { order: TrackedMarketplaceOrder }) {
  return (
    <section className="rounded-[12px] border border-border bg-white p-5">
      <h2 className="text-base font-medium tracking-[-0.03em] text-navy">
        Products
      </h2>
      <ul className="mt-4 space-y-4">
        {order.lines.map((line, index) => (
          <li
            key={`${line.productId}-${index}`}
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6"
          >
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <Link
                to={marketplaceProductPath(line.productId)}
                className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden"
              >
                {line.imageUrl ? (
                  <img
                    src={line.imageUrl}
                    alt=""
                    className="size-full object-contain"
                  />
                ) : null}
              </Link>
              <div className="min-w-0">
                <p className="w-fit text-sm font-medium text-navy">{line.name}</p>
                <Link
                  to={marketplaceProductPath(line.productId)}
                  className="mt-1 inline-flex items-center gap-0.5 text-[13px] font-normal text-primary"
                >
                  View specs
                  <CaretRightIcon className="size-3 mt-[2.5px]" weight="bold" />
                </Link>
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 pl-[4.25rem] sm:shrink-0 sm:justify-end sm:gap-16 sm:pl-0">
              <p className="text-sm text-navy">Quantity: {line.quantity}</p>
              <p className="text-sm font-medium text-navy">
                {formatCartMoney(line.lineTotal)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function StatusCard({ order }: { order: TrackedMarketplaceOrder }) {
  return (
    <section className="flex h-full flex-col rounded-[12px] border border-border bg-white p-5">
      <h2 className="text-base font-medium tracking-[-0.03em] text-navy">
        Status
      </h2>
      <ol className="relative mt-5 flex flex-1 flex-col gap-5 md:justify-between md:gap-0">
        <span
          aria-hidden
          className="pointer-events-none absolute top-2 bottom-2 left-[7px] border-l-[1.5px] border-dotted border-border"
        />
        {order.steps.map((step) => (
          <li key={step.id} className="relative flex items-start gap-3 md:items-center">
            <CheckCircle
              className={cn(
                "relative z-10 mt-0.5 size-4 shrink-0 md:mt-0",
                step.state === "upcoming" ? "text-navy/40" : "text-primary",
              )}
              weight="fill"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:flex-row lg:items-center lg:justify-between lg:gap-3">
              <p className="text-sm leading-5 font-medium text-navy">
                {step.title}
              </p>
              {step.at ? (
                <p className="text-xs leading-5 text-navy lg:shrink-0 lg:text-right">
                  {format(new Date(step.at), "d MMM yyyy, HH:mm")}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function DeliveryCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[12px] border border-border bg-white p-5">
      <h2 className="text-base font-medium tracking-[-0.03em] text-navy">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-navy">{children}</p>
    </section>
  );
}

function SummaryCard({ order }: { order: TrackedMarketplaceOrder }) {
  return (
    <section className="rounded-[12px] border border-border bg-white p-5">
      <h2 className="text-base font-medium tracking-[-0.03em] text-navy">
        Order summary
      </h2>
      <dl className="mt-4 space-y-4 text-sm">
        <Row label="Subtotal" value={formatCartMoney(order.subtotal)} />
        {order.discount > 0 ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-navy">Discount</dt>
            <dd className="font-medium text-primary">
              − {formatCartMoney(order.discount)}
            </dd>
          </div>
        ) : (
          <Row label="Discount" value={formatCartMoney(0)} />
        )}
        <Row label="Shipping" value={formatCartMoney(order.shipping)} />
        <Row
          label={`VAT (${VAT_PERCENT}%)`}
          value={formatCartMoney(order.vat)}
        />
        <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
          <dt className="font-semibold text-navy">Total</dt>
          <dd className="font-medium text-navy">
            {formatCartMoney(order.total)}
          </dd>
        </div>
      </dl>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-navy">{label}</dt>
      <dd className="font-medium text-navy">{value}</dd>
    </div>
  );
}
