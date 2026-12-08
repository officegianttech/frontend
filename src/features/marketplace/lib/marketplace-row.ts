import { useEffect, useState } from "react";

const queries = [
  "(min-width: 1280px)",
  "(min-width: 1024px)",
  "(min-width: 640px)",
] as const;

export function marketplaceRowSize() {
  if (typeof window === "undefined") {
    return 6;
  }

  if (window.matchMedia(queries[0]).matches) {
    return 6;
  }

  if (window.matchMedia(queries[1]).matches) {
    return 5;
  }

  if (window.matchMedia(queries[2]).matches) {
    return 3;
  }

  return 2;
}

export function onMarketplaceRowChange(sync: () => void) {
  const media = queries.map((query) => window.matchMedia(query));

  sync();
  media.forEach((entry) => entry.addEventListener("change", sync));

  return () => {
    media.forEach((entry) => entry.removeEventListener("change", sync));
  };
}

export function marketplaceSlideStyle(offset: number, perPage: number, gap: string) {
  return {
    transform: `translateX(calc(-${offset} * (100% + ${gap}) / ${perPage}))`,
  };
}

export function marketplaceSlideItemStyle(perPage: number, gap: string) {
  return {
    flex: `0 0 calc((100% - ${perPage - 1} * ${gap}) / ${perPage})`,
  };
}

export function useMarketplaceSlide(itemCount: number) {
  const [perPage, setPerPage] = useState(marketplaceRowSize);
  const [offset, setOffset] = useState(0);
  const maxOffset = Math.max(itemCount - perPage, 0);

  useEffect(() => {
    return onMarketplaceRowChange(() => setPerPage(marketplaceRowSize()));
  }, []);

  useEffect(() => {
    setOffset((current) => Math.min(current, maxOffset));
  }, [maxOffset]);

  function step(delta: number) {
    setOffset((current) => {
      if (maxOffset === 0) {
        return 0;
      }

      return (current + delta + maxOffset + 1) % (maxOffset + 1);
    });
  }

  return {
    perPage,
    offset,
    canSlide: maxOffset > 0,
    prev: () => step(-1),
    next: () => step(1),
  };
}
