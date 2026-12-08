import { ArrowRightIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import {
  formatNaira,
  homeProducts,
  marketplacePath,
} from "@/features/home/data";

export function Supplies() {
  return (
    <section className="border-t">
      <div className="mx-auto max-w-7xl px-4 py-24 md:px-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-4xl font-normal tracking-[-0.03em] sm:text-5xl">
              Everyday supplies
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              A preview of the marketplace. Prices update when the catalog is
              connected.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="hidden shrink-0 items-center gap-1 text-sm font-medium sm:inline-flex"
          >
            Browse the marketplace
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {homeProducts.map((product) => (
            <Link
              key={product.slug}
              to={marketplacePath(product.categorySlug)}
              className="flex flex-col rounded-xl bg-secondary p-5 hover:bg-accent"
            >
              <span className="text-xs text-muted-foreground">
                {product.categoryName}
              </span>
              <span className="mt-3 font-medium">{product.name}</span>
              <span className="text-sm text-muted-foreground">
                {product.detail}
              </span>
              <span className="mt-6 text-sm text-primary tabular-nums">
                {formatNaira(product.price)}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
