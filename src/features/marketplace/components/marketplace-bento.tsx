import { Coffee } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import furnitureBackground from "@/assets/vecteezy_modern-home-office-with-red-ergonomic-chair-and-green-plants_54417977.jpeg";
import printingBackground from "@/assets/vecteezy_hp-envy-photo-7155-printer-in-modern-office-setting_69069581.jpg";
import { cn } from "cn";

const tiles = [
  {
    to: "/marketplace?category=printing-consumables",
    label: "Printing",
    title: "Ink, paper, and the rest of the tray.",
    body: "The weekly print run, in one aisle.",
    image: printingBackground,
    imageClassName: "object-cover object-[58%_62%]",
    className:
      "relative min-h-64 overflow-hidden text-white md:col-span-2 md:row-span-2 md:min-h-[28rem]",
    bodyClassName: "text-white/70",
  },
  {
    to: "/marketplace?sort=deals",
    label: "Deals",
    title: "Marked down this week.",
    body: "Paper, pantry, and kit on the deals list.",
    className: "min-h-40 bg-[#fff4eb] text-navy md:col-span-2",
    bodyClassName: "text-muted-foreground",
  },
  {
    to: "/marketplace?category=office-furniture",
    label: "Furniture",
    title: "Chairs and desks.",
    body: "For the people who sit all day.",
    image: furnitureBackground,
    imageClassName: "object-cover object-center",
    className: "relative min-h-40 overflow-hidden text-navy",
    bodyClassName: "text-navy/70",
  },
  {
    to: "/marketplace?category=breakroom-pantry",
    label: "Pantry",
    title: "Coffee and the rest.",
    body: "What the kitchen runs out of first.",
    icon: Coffee,
    className: "min-h-40 bg-secondary text-navy",
    bodyClassName: "text-muted-foreground",
  },
];

export function MarketplaceBento() {
  return (
    <section aria-labelledby="office-staples">
      <div className="mx-auto max-w-marketplace px-4 pb-10 md:px-6">
        <h2
          id="office-staples"
          className="text-xl font-medium tracking-[-0.03em] md:text-2xl"
        >
          Office staples
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-4 md:grid-rows-2">
          {tiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <Link
                key={tile.to}
                to={tile.to}
                className={cn(
                  "flex flex-col justify-between rounded-[12px] p-5 md:p-6",
                  tile.className,
                )}
              >
                {"image" in tile && tile.image ? (
                  <>
                    <img
                      src={tile.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className={cn(
                        "absolute inset-0 size-full",
                        tile.imageClassName,
                      )}
                    />
                    {/* <span className="absolute inset-0 bg-navy/70" /> */}
                  </>
                ) : null}
                <p className="relative text-sm font-medium text-primary">
                  {tile.label}
                </p>
                <div className="relative mt-8">
                  {Icon ? (
                    <Icon className="mb-3 size-6 text-primary" weight="regular" />
                  ) : null}
                  <h3 className="max-w-sm text-xl font-normal tracking-[-0.03em] md:text-2xl md:leading-[1.15]">
                    {tile.title}
                  </h3>
                  <p
                    className={cn(
                      "mt-2 max-w-sm text-sm leading-6",
                      tile.bodyClassName,
                    )}
                  >
                    {tile.body}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
