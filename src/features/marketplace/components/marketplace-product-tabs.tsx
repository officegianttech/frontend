import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { HomeProduct } from "@/features/home/data";
import { MarketplaceProductRail } from "@/features/marketplace/components/marketplace-product-rail";
import type { MarketplaceCardProduct } from "@/features/marketplace/lib/products";
import { MarketplaceProductReviews } from "@/features/marketplace/components/marketplace-product-reviews";
import { ease, productViewport } from "@/features/marketplace/lib/motion";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { cn } from "cn";

const tabs = [
  { value: "information", label: "Product information" },
  { value: "specifications", label: "Specifications" },
  { value: "reviews", label: "Reviews" },
  { value: "recommended", label: "Recommended products" },
] as const;

type TabValue = (typeof tabs)[number]["value"];

type MarketplaceProductTabsProps = {
  product: HomeProduct;
  related: MarketplaceCardProduct[];
  sku?: string | null;
  description?: string | null;
};

export function MarketplaceProductTabs({
  product,
  related,
  sku,
  description,
}: MarketplaceProductTabsProps) {
  const reduceMotion = useReducedMotion();
  const navRef = useRef<HTMLElement>(null);
  const clickingRef = useRef(false);
  const [active, setActive] = useState<TabValue>("information");
  const [headerHeight, setHeaderHeight] = useState(0);
  const [navHeight, setNavHeight] = useState(0);
  const offset = headerHeight + navHeight;

  const specs = [
    { label: "Product", value: product.name },
    { label: "Pack", value: product.detail },
    { label: "Category", value: product.categoryName },
    { label: "SKU", value: sku?.trim() || "—" },
    { label: "Price", value: `NGN ${product.price.toLocaleString("en-NG")}` },
  ];

  useEffect(() => {
    const header = document.querySelector("header");
    const nav = navRef.current;
    if (!header || !nav) {
      return;
    }

    const headerEl = header;
    const navEl = nav;

    function measure() {
      setHeaderHeight(headerEl.getBoundingClientRect().height);
      setNavHeight(navEl.getBoundingClientRect().height);
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(headerEl);
    observer.observe(navEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function onScroll() {
      if (clickingRef.current) {
        return;
      }

      let current: TabValue = tabs[0].value;
      for (const tab of tabs) {
        const section = document.getElementById(`product-${tab.value}`);
        if (!section) {
          continue;
        }
        if (section.getBoundingClientRect().top <= offset + 8) {
          current = tab.value;
        }
      }
      setActive(current);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [offset]);

  function goTo(value: TabValue) {
    const section = document.getElementById(`product-${value}`);
    if (!section) {
      return;
    }

    clickingRef.current = true;
    setActive(value);
    section.scrollIntoView({
      behavior: reduceMotion ? "instant" : "smooth",
      block: "start",
    });
    window.setTimeout(() => {
      clickingRef.current = false;
    }, reduceMotion ? 50 : 700);
  }

  return (
    <div className="mt-8 md:mt-14">
      <motion.nav
        ref={navRef}
        aria-label="Product details"
        className="sticky z-30 -mx-4 border-b border-border bg-white px-4 md:-mx-6 md:px-6"
        style={{ top: headerHeight }}
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2, ease }}
      >
        <LayoutGroup>
          <div className="flex gap-4 overflow-x-auto md:gap-8">
            {tabs.map((tab) => {
              const selected = tab.value === active;

              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-current={selected ? "true" : undefined}
                  onClick={() => goTo(tab.value)}
                  className={cn(
                    "relative shrink-0 cursor-pointer px-1 py-2.5 text-xs font-medium transition-colors md:py-3 md:text-sm",
                    selected
                      ? "text-navy"
                      : "text-muted-foreground hover:text-navy",
                  )}
                >
                  {tab.label}
                  {selected ? (
                    <motion.span
                      layoutId={reduceMotion ? undefined : "product-tab"}
                      className="absolute inset-x-0 -bottom-px h-0.5 bg-primary"
                      transition={{ duration: 0.35, ease }}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </motion.nav>
      <motion.section
        id="product-information"
        aria-labelledby="product-information-heading"
        className="border-b border-border/60 py-6 md:py-10"
        style={{ scrollMarginTop: offset }}
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={productViewport}
        transition={{ duration: 0.55, ease }}
      >
        <h2
          id="product-information-heading"
          className="text-sm font-medium tracking-[-0.03em] text-navy md:text-lg"
        >
          Product information
        </h2>
        <div className="mt-2 max-w-3xl space-y-3 text-xs leading-5 whitespace-pre-wrap text-navy md:mt-4 md:space-y-4 md:text-sm md:leading-6">
          {description?.trim() ? (
            description
              .trim()
              .split(/\n{2,}/)
              .map((paragraph) => <p key={paragraph}>{paragraph}</p>)
          ) : (
            <p>No description yet.</p>
          )}
        </div>
      </motion.section>
      <motion.section
        id="product-specifications"
        aria-labelledby="product-specifications-heading"
        className="border-b border-border/60 py-6 md:py-10"
        style={{ scrollMarginTop: offset }}
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={productViewport}
        transition={{ duration: 0.55, ease }}
      >
        <h2
          id="product-specifications-heading"
          className="text-sm font-medium tracking-[-0.03em] text-navy md:text-lg"
        >
          Specifications
        </h2>
        <dl className="mt-4 w-full overflow-hidden">
          {specs.map((spec, index) => (
            <motion.div
              key={spec.label}
              className={cn(
                "grid items-center gap-1 px-3 py-3 text-xs grid-cols-2 sm:gap-8 md:px-4 md:py-3.5 md:text-sm",
                index % 2 === 0 ? "bg-muted" : "bg-white",
              )}
              initial={reduceMotion ? false : { opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={productViewport}
              transition={{ duration: 0.4, delay: index * 0.05, ease }}
            >
              <dt className="flex items-center gap-2.5 text-navy font-medium">
                <Checkbox
                  checked
                  aria-hidden
                  tabIndex={-1}
                  className="pointer-events-none size-3 rounded-[3px] md:size-4 md:rounded-[4px] [&_svg]:!size-2.5 md:[&_svg]:!size-3.5"
                />
                {spec.label}
              </dt>
              <dd className="pl-7 text-navy sm:pl-0">{spec.value}</dd>
            </motion.div>
          ))}
        </dl>
      </motion.section>
      <motion.section
        id="product-reviews"
        aria-labelledby="product-reviews-heading"
        className="border-b border-border py-6 md:py-10"
        style={{ scrollMarginTop: offset }}
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={productViewport}
        transition={{ duration: 0.55, ease }}
      >
        <h2
          id="product-reviews-heading"
          className="text-sm font-medium tracking-[-0.03em] text-navy md:text-lg"
        >
          Reviews
        </h2>
        <MarketplaceProductReviews productName={product.name} />
      </motion.section>
      <motion.div
        id="product-recommended"
        className="py-6 md:py-10"
        style={{ scrollMarginTop: offset }}
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={productViewport}
        transition={{ duration: 0.55, ease }}
      >
        {related.length > 0 ? (
          <MarketplaceProductRail
            id="product-recommended-heading"
            title="Recommended products"
            products={related}
            flush
          />
        ) : (
          <section aria-labelledby="product-recommended-heading">
            <h2
              id="product-recommended-heading"
              className="text-sm font-medium tracking-[-0.03em] text-navy md:text-lg"
            >
              Recommended products
            </h2>
            <p className="mt-4 text-xs leading-5 text-navy md:text-sm md:leading-6">
              No recommended products to show yet.
            </p>
          </section>
        )}
      </motion.div>
    </div>
  );
}
