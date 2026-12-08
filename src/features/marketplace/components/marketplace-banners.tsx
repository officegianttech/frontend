import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import bannerBackground from "@/assets/vecteezy_modern-workspace-with-green-accents-and-minimal-design_53201577.jpeg";
import { cn } from "cn";

const AUTO_ADVANCE = false;
const AUTO_ADVANCE_MS = 6000;

const slides = [
  {
    to: "/marketplace?sort=deals",
    image: bannerBackground,
    imageClassName: "object-cover object-left -scale-x-100",
    title: (
      <>
        Shop amazing deals
        <br />
        from your favourite brands.
      </>
    ),
    body: "Paper, ink, pantry, and furniture from one catalogue. All in one place.",
    cta: "Shop deals",
    ctaClassName: "bg-primary text-white",
  },
  {
    to: "/marketplace?sort=brands",
    image: bannerBackground,
    imageClassName: "object-cover object-left -scale-x-100",
    title: (
      <>
        Restock the office
        <br />
        without extra shops.
      </>
    ),
    body: "Jump to a supplier you already know.",
    cta: "Browse brands",
    ctaClassName: "bg-white text-navy",
  },
];

export function MarketplaceBanners() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!AUTO_ADVANCE || paused || reduceMotion || slides.length < 2) {
      return;
    }

    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(id);
  }, [active, paused, reduceMotion]);

  return (
    <section
      aria-label="Promotions"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false);
        }
      }}
    >
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <Link
              key={slide.to}
              to={slide.to}
              className="relative flex min-h-[16rem] w-full shrink-0 flex-col overflow-hidden py-8 text-white md:min-h-[20rem] md:py-10"
            >
              <img
                src={slide.image}
                alt=""
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
                fetchPriority={index === 0 ? "high" : "low"}
                className={cn(
                  "absolute inset-0 size-full",
                  slide.imageClassName,
                )}
              />
              <span className="absolute inset-0 bg-navy/40" />
              <div className="relative mx-auto w-full max-w-marketplace px-4 md:px-6">
                <h2 className="text-2xl font-medium leading-[1.15] tracking-[-0.03em] md:text-3xl lg:text-4xl">
                  {slide.title}
                </h2>
                <p className="mt-3 max-w-sm text-sm font-medium leading-6 text-white/70 md:text-base">
                  {slide.body}
                </p>
                <span
                  className={cn(
                    "mt-5 inline-flex h-10 items-center rounded-[10px] px-4 text-sm font-medium",
                    slide.ctaClassName,
                  )}
                >
                  {slide.cta}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <div
        className="mx-auto flex max-w-marketplace items-center justify-center gap-2 px-4 py-4 md:px-6"
        role="tablist"
        aria-label="Banner slides"
      >
        {slides.map((slide, index) => {
          const current = index === active;

          return (
            <button
              key={slide.to}
              type="button"
              role="tab"
              aria-label={`Slide ${index + 1}`}
              aria-selected={current}
              className={cn(
                "h-2 rounded-full transition-[width,background-color] duration-300",
                current ? "w-6 bg-navy" : "w-2 bg-navy/25 hover:bg-navy/45",
              )}
              onClick={() => setActive(index)}
            />
          );
        })}
      </div>
    </section>
  );
}
