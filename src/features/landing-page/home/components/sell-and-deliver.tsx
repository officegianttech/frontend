export function SellAndDeliver() {
  return (
    <section className="border-t">
      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-24 md:grid-cols-2 md:px-10">
        <div id="sell" className="scroll-mt-20 rounded-xl bg-secondary p-8">
          <h2 className="text-3xl font-normal tracking-[-0.03em]">
            Sell supplies
          </h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            List products for offices that reorder. Office Giant brings the
            buyers, collects payment, and arranges delivery.
          </p>
        </div>
        <div
          id="ride"
          className="scroll-mt-20 rounded-xl bg-navy p-8 text-white"
        >
          <h2 className="text-3xl font-normal tracking-[-0.03em]">
            Deliver orders
          </h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-white/70">
            Pick up from a supplier and drop the order at the office. You choose
            when you are available, and you get paid for the delivery.
          </p>
        </div>
      </div>
    </section>
  );
}
