import { ArrowRightIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import { homeCategories, marketplacePath } from "@/features/home/data";

export function Categories() {
  return (
    <section className="border-t">
      <div className="mx-auto max-w-7xl px-4 py-24 md:px-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-4xl font-normal tracking-[-0.03em] sm:text-5xl">
            Shop by category
          </h2>
          <Link
            to="/marketplace"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium"
          >
            All categories
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
          {homeCategories.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.slug}
                to={marketplacePath(category.slug)}
                className="flex items-start gap-3 rounded-xl bg-secondary p-4 hover:bg-accent"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                  <Icon className="size-4" />
                </span>
                <span className="text-sm leading-5">{category.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
