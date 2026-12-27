import { CaretLeft, CaretRight, type Icon } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { ease } from "@/features/marketplace/lib/motion";
import {
  productMediaSlides,
  type ProductMediaSlide,
} from "@/features/marketplace/lib/product-media";
import { cn } from "cn";

const arrowClassName =
  "absolute top-1/2 z-10 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-navy bg-white text-navy transition-colors duration-300 hover:bg-secondary md:size-9";

type MarketplaceProductGalleryProps = {
  categorySlug: string;
  Icon?: Icon;
  images?: string[];
};

function SlideVisual({
  slide,
  Icon,
  size,
}: {
  slide: ProductMediaSlide;
  Icon?: Icon;
  size: "main" | "thumb";
}) {
  if (slide.kind === "image") {
    return (
      <img
        src={slide.src}
        alt=""
        className={cn(
          "max-h-full max-w-full object-contain",
          size === "main" ? "p-6 md:p-10 lg:p-14" : "p-1.5 md:p-2",
        )}
      />
    );
  }

  if (!Icon) {
    return null;
  }

  return (
    <Icon
      className={size === "main" ? "size-16 text-primary md:size-24 lg:size-32" : "size-5 text-primary md:size-6"}
      weight={slide.weight}
    />
  );
}

export function MarketplaceProductGallery({
  categorySlug,
  Icon,
  images,
}: MarketplaceProductGalleryProps) {
  const slides = useMemo(
    () => productMediaSlides(categorySlug, images),
    [categorySlug, images],
  );
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const current = slides[active] ?? slides[0];

  useEffect(() => {
    setActive(0);
    setDirection(1);
  }, [categorySlug]);

  function select(index: number) {
    if (index === active) {
      return;
    }

    setDirection(index > active ? 1 : -1);
    setActive(index);
  }

  function step(delta: 1 | -1) {
    const next = (active + delta + slides.length) % slides.length;
    setDirection(delta);
    setActive(next);
  }

  if (!current) {
    return null;
  }

  return (
    <div className="space-y-2 md:space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-secondary md:rounded-[12px]">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            className="absolute inset-0 flex items-center justify-center"
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * 40 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction * -40 }
            }
            transition={{ duration: 0.38, ease }}
          >
            <SlideVisual slide={current} Icon={Icon} size="main" />
          </motion.div>
        </AnimatePresence>
        {slides.length > 1 ? (
          <>
            <motion.button
              type="button"
              aria-label="Previous image"
              className={cn(arrowClassName, "left-2 md:left-3")}
              whileTap={reduceMotion ? undefined : { scale: 0.9 }}
              onClick={() => step(-1)}
            >
              <CaretLeft className="size-3.5 md:size-4" weight="bold" />
            </motion.button>
            <motion.button
              type="button"
              aria-label="Next image"
              className={cn(arrowClassName, "right-2 md:right-3")}
              whileTap={reduceMotion ? undefined : { scale: 0.9 }}
              onClick={() => step(1)}
            >
              <CaretRight className="size-3.5 md:size-4" weight="bold" />
            </motion.button>
          </>
        ) : null}
      </div>
      {slides.length > 0 ? (
        <div className="grid grid-cols-5 gap-2 md:gap-3">
          {slides.map((slide, index) => {
            const selected = index === active;

            return (
              <motion.button
                key={slide.id}
                type="button"
                aria-label={`View image ${index + 1}`}
                aria-current={selected ? "true" : undefined}
                onClick={() => select(index)}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08 + index * 0.04, ease }}
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                className={cn(
                  "relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded-[10px] bg-secondary transition-colors duration-300 md:rounded-[12px]",
                  selected
                    ? "border-primary"
                    : "border-transparent hover:border-primary/30",
                )}
              >
                <SlideVisual slide={slide} Icon={Icon} size="thumb" />
                <AnimatePresence>
                  {selected ? (
                    <motion.span
                      className="absolute inset-0 bg-primary/10"
                      aria-hidden
                      initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
                      transition={{ duration: 0.25, ease }}
                    />
                  ) : null}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
