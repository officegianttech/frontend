import { CheckCircle } from "@phosphor-icons/react";
import { format } from "date-fns";
import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  homeCategories,
  marketplaceProductPath,
} from "@/features/home/data";
import { MarketplaceLayout } from "@/features/marketplace/components/marketplace-layout";
import { formatCartMoney } from "@/features/marketplace/lib/cart";
import { ease } from "@/features/marketplace/lib/motion";
import { categoryImages } from "@/features/marketplace/lib/product-media";
import {
  readPreviewOrder,
  type PreviewOrder,
  type PreviewOrderLine,
} from "@/features/marketplace/lib/preview-order";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { cn } from "cn";

const fieldClassName = "h-11 rounded-[12px] px-3";

export function TrackOrdersPage() {
  return (
    <MarketplaceLayout>
      <TrackOrdersContent />
    </MarketplaceLayout>
  );
}

function TrackOrdersContent() {
  const reduceMotion = useReducedMotion();
  const stored = useMemo(() => readPreviewOrder(), []);
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{
    orderNumber?: string;
    email?: string;
  }>({});
  const [notFound, setNotFound] = useState(false);
  const [order, setOrder] = useState<PreviewOrder | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: { orderNumber?: string; email?: string } = {};
    if (!orderNumber.trim()) next.orderNumber = "Enter an order number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter an email.";
    }
    setErrors(next);
    setNotFound(false);

    if (Object.keys(next).length > 0) {
      const first = Object.keys(next)[0];
      document.getElementById(`track-${first}`)?.focus();
      return;
    }

    const id = orderNumber.trim().toUpperCase();
    const mail = email.trim().toLowerCase();
    const match =
      stored &&
      stored.id.toUpperCase() === id &&
      stored.email.toLowerCase() === mail
        ? stored
        : null;

    setOrder(match);
    setNotFound(!match);
  }

  return (
    <div className="mx-auto max-w-xl px-4 pt-16 pb-16 md:px-6 min-h-[80vh]">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease }}
      >
        <h1 className="text-2xl font-medium tracking-[-0.03em] text-navy md:text-3xl">
          Track orders
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Enter the email and order number from your confirmation to look up an
          order placed in this browser.
        </p>
      </motion.div>

      <motion.form
        className="mt-8 space-y-4 rounded-[12px] border border-border bg-white p-5"
        onSubmit={handleSubmit}
        noValidate
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.06, ease }}
      >
        <div className="grid gap-1.5">
          <Label htmlFor="track-orderNumber" className="gap-1">
            Order number
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          </Label>
          <Input
            id="track-orderNumber"
            value={orderNumber}
            placeholder="OG-123456"
            autoComplete="off"
            spellCheck={false}
            className={fieldClassName}
            aria-invalid={Boolean(errors.orderNumber)}
            aria-required
            onChange={(event) => {
              setOrderNumber(event.target.value);
              setErrors((current) => ({ ...current, orderNumber: undefined }));
            }}
          />
          {errors.orderNumber ? (
            <p className="text-xs text-destructive">{errors.orderNumber}</p>
          ) : null}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="track-email" className="gap-1">
            Email
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          </Label>
          <Input
            id="track-email"
            type="email"
            value={email}
            placeholder="Enter the email on the order"
            autoComplete="email"
            className={fieldClassName}
            aria-invalid={Boolean(errors.email)}
            aria-required
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors((current) => ({ ...current, email: undefined }));
            }}
          />
          {errors.email ? (
            <p className="text-xs text-destructive">{errors.email}</p>
          ) : null}
        </div>
        {notFound ? (
          <p className="text-sm text-destructive" role="alert">
            We couldn't find an order with those details in this browser.
          </p>
        ) : null}
        <Button
          type="submit"
          className="h-12 w-full cursor-pointer rounded-[12px] text-base"
        >
          Track order
        </Button>
      </motion.form>

      {order ? <OrderResult order={order} /> : null}
    </div>
  );
}

function OrderResult({ order }: { order: PreviewOrder }) {
  const reduceMotion = useReducedMotion();
  const placedOn = format(new Date(order.placedAt), "d MMMM yyyy");

  return (
    <motion.div
      className="mt-6 space-y-4"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease }}
    >
      <section className="rounded-[12px] border border-border bg-white p-5">
        <p className="text-[11px] text-muted-foreground">Order number</p>
        <p className="mt-0.5 text-sm font-semibold tabular-nums text-navy">
          {order.id}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          Placed on {placedOn}
        </p>
      </section>
      <StatusCard placedOn={placedOn} />
      <section className="rounded-[12px] border border-border bg-white p-5">
        <h2 className="text-base font-medium tracking-[-0.03em] text-navy">
          Items
        </h2>
        <ul className="mt-4 space-y-4">
          {order.lines.map((line) => (
            <ResultLine key={line.slug} line={line} />
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-sm">
          <span className="font-semibold text-navy">Total</span>
          <span className="font-semibold tabular-nums text-navy">
            {formatCartMoney(order.total)}
          </span>
        </div>
      </section>
      <section className="rounded-[12px] border border-border bg-white p-5">
        <h2 className="text-base font-medium tracking-[-0.03em] text-navy">
          Delivery details
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {order.firstName} {order.lastName}
          {order.company ? (
            <>
              <br />
              {order.company}
            </>
          ) : null}
          <br />
          {order.address}
          <br />
          {order.phone}
        </p>
      </section>
    </motion.div>
  );
}

function ResultLine({ line }: { line: PreviewOrderLine }) {
  const fallback = categoryImages[line.categorySlug];
  const Icon = homeCategories.find(
    (category) => category.slug === line.categorySlug,
  )?.icon;
  const image = line.image ?? fallback ?? null;

  return (
    <li className="flex items-start gap-3">
      <Link
        to={marketplaceProductPath(line.slug)}
        className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-secondary"
      >
        {image ? (
          <img
            src={image}
            alt=""
            className="max-h-full max-w-full object-contain p-1.5"
          />
        ) : Icon ? (
          <Icon className="size-6 text-primary" weight="regular" />
        ) : null}
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          to={marketplaceProductPath(line.slug)}
          className="block truncate text-sm font-medium text-navy hover:text-primary"
        >
          {line.name}
        </Link>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Quantity : {line.quantity}
        </p>
      </div>
      <p className="shrink-0 text-sm font-semibold tabular-nums text-navy">
        {formatCartMoney(line.price * line.quantity)}
      </p>
    </li>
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
      <h2 className="mb-4 text-base font-medium tracking-[-0.03em] text-navy">
        Status
      </h2>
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
                step.state === "done" && "text-primary",
                step.state === "current" && "text-navy",
                step.state === "upcoming" && "text-muted-foreground",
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
