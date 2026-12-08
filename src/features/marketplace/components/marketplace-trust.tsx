import {
  ArrowCounterClockwise,
  Headset,
  LockKey,
  Truck,
} from "@phosphor-icons/react";

const items = [
  {
    title: "Secure payments",
    body: "Encrypted checkout, from card or transfer through to confirmation.",
    icon: LockKey,
  },
  {
    title: "Fast delivery",
    body: "Typically at your address within 3–5 working days.",
    icon: Truck,
  },
  {
    title: "Easy returns",
    body: "30 days to send it back for a refund or exchange.",
    icon: ArrowCounterClockwise,
  },
  {
    title: "24/7 support",
    body: "Help with orders and delivery, any hour of the day.",
    icon: Headset,
  },
];

export function MarketplaceTrust() {
  return (
    <section aria-label="Why shop here">
      <div className="mx-auto max-w-marketplace px-4 pb-10 md:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col gap-3 rounded-[12px] bg-secondary px-4 py-5 sm:flex-row sm:items-start"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-white text-primary">
                  <Icon className="size-5" weight="regular" />
                </span>
                <div>
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
                    {item.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
