import { Star } from "@phosphor-icons/react";
import { cn } from "cn";

/** Stable placeholder until product reviews ship. */
export function placeholderRating(slug: string) {
  let hash = 0;
  for (let index = 0; index < slug.length; index += 1) {
    hash = (hash * 31 + slug.charCodeAt(index)) >>> 0;
  }
  return Math.round((3.8 + (hash % 12) / 10) * 10) / 10;
}

export function RatingStars({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <span className="flex items-center gap-px" aria-hidden>
      {Array.from({ length: 5 }, (_, index) => {
        const filled = value >= index + 1;
        const half = !filled && value >= index + 0.5;

        return (
          <Star
            key={index}
            weight={filled || half ? "fill" : "regular"}
            className={cn(
              "size-3.5",
              filled || half ? "text-yellow-500" : "text-navy/20",
              className,
            )}
          />
        );
      })}
    </span>
  );
}
