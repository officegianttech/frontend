import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import computersImage from "@/assets/vecteezy_minimalist-imac-setup-with-green-display_69734053.png";
import filingImage from "@/assets/vecteezy_four-colorful-binders-in-a-row-isolated-on-transparent_86448170.png";
import furnitureImage from "@/assets/vecteezy_chair-isolated-on-transparent-background_48723245.png";
import hygieneImage from "@/assets/vecteezy_blue-detergent-bottles-sponges-cleaning-brush_87865748.png";
import pantryImage from "@/assets/vecteezy_a-coffee-maker-coffee-cup-and-knife-on-a-white-background_47308609.png";
import paperImage from "@/assets/vecteezy_black-wire-inbox-tray-with-blank-white-paper_87471723.png";
import printingImage from "@/assets/vecteezy_realistic-printer-on-transparent-background_59494201.png";
import writingImage from "@/assets/vecteezy_a-collection-of-various-stylish-writing-pens-neatly_87951166.png";
import categoryCardBackground from "@/assets/vecteezy_soft-colorful-background-with-gradient-pastel-color-palette_20638364.jpg";
import { homeCategories, marketplacePath } from "@/features/home/data";
import {
  marketplaceSlideItemStyle,
  marketplaceSlideStyle,
  useMarketplaceSlide,
} from "@/features/marketplace/lib/marketplace-row";
import {
  ease,
  marketplaceViewport,
} from "@/features/marketplace/lib/motion";

const gap = "0.75rem";

const categoryImages: Partial<Record<string, string>> = {
  "breakroom-pantry": pantryImage,
  "computers-accessories": computersImage,
  "filing-organisation": filingImage,
  "hygiene-cleaning": hygieneImage,
  "office-furniture": furnitureImage,
  "paper-notebooks": paperImage,
  "printing-consumables": printingImage,
  "writing-correction": writingImage,
};

export function MarketplaceCategories() {
  const { perPage, offset, canSlide, prev, next } = useMarketplaceSlide(
    homeCategories.length,
  );
  const reduceMotion = useReducedMotion();

  return (
    <section aria-labelledby="shop-by-category" aria-roledescription="carousel">
      <div className="mx-auto max-w-marketplace px-4 py-6 md:px-6 md:py-8">
        <div className="flex items-center justify-between gap-4">
          <motion.h2
            id="shop-by-category"
            className="text-base font-medium tracking-[-0.03em] md:text-2xl"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={marketplaceViewport}
            transition={{ duration: 0.55, ease }}
          >
            Shop by category
          </motion.h2>
          {canSlide ? (
            <motion.div
              className="flex shrink-0 items-center gap-1.5 md:gap-2"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={marketplaceViewport}
              transition={{ duration: 0.5, delay: 0.08, ease }}
            >
              <button
                type="button"
                aria-label="Previous categories"
                className="inline-flex size-5 cursor-pointer items-center justify-center rounded-full border border-navy bg-white text-navy transition-colors duration-300 hover:bg-secondary md:size-8"
                onClick={prev}
              >
                <CaretLeft className="size-2.5 md:size-4" weight="bold" />
              </button>
              <button
                type="button"
                aria-label="Next categories"
                className="inline-flex size-5 cursor-pointer items-center justify-center rounded-full border border-navy bg-white text-navy transition-colors duration-300 hover:bg-secondary md:size-8"
                onClick={next}
              >
                <CaretRight className="size-2.5 md:size-4" weight="bold" />
              </button>
            </motion.div>
          ) : null}
        </div>
        <div className="mt-4 overflow-hidden">
          <div
            className="flex w-full gap-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={marketplaceSlideStyle(offset, perPage, gap)}
          >
            {homeCategories.map((category, index) => {
              const Icon = category.icon;
              const image = categoryImages[category.slug];
              const eager = index < offset + 4;

              return (
                <motion.div
                  key={category.slug}
                  className="min-w-0"
                  style={marketplaceSlideItemStyle(perPage, gap)}
                  initial={
                    reduceMotion || index >= perPage
                      ? false
                      : { opacity: 0, scale: 0.96 }
                  }
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={marketplaceViewport}
                  transition={{
                    duration: 0.5,
                    delay: 0.06 + (index % perPage) * 0.05,
                    ease,
                  }}
                >
                  <Link
                    to={marketplacePath(category.slug)}
                    aria-label={category.name}
                    className="group flex flex-col items-center gap-3 text-center"
                  >
                    <span
                      className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-[12px] bg-cover bg-center p-5"
                      style={{
                        backgroundImage: `url(${categoryCardBackground})`,
                      }}
                    >
                      {image ? (
                        <img
                          src={image}
                          alt=""
                          loading={eager ? "eager" : "lazy"}
                          decoding="async"
                          fetchPriority={eager && index === 0 ? "high" : "low"}
                          className="relative z-10 max-h-full max-w-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                        />
                      ) : (
                        <Icon
                          className="relative z-10 size-8 text-primary transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
                          weight="regular"
                        />
                      )}
                    </span>
                    {/* <span className="text-sm font-medium leading-5">
                      {category.name}
                    </span> */}
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
