import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  placeholderReviews,
  reviewSummary,
  type ProductReview,
} from "@/features/marketplace/lib/reviews";
import { RatingStars } from "@/features/marketplace/lib/rating";
import { ease, productViewport } from "@/features/marketplace/lib/motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/components/ui/accordion";

function StarRow({
  star,
  count,
  total,
  delay,
}: {
  star: number;
  count: number;
  total: number;
  delay: number;
}) {
  const reduceMotion = useReducedMotion();
  const width = total === 0 ? "0%" : `${(count / total) * 100}%`;

  return (
    <div className="flex items-center gap-3">
      <span className="w-16 shrink-0 rounded-full border border-border px-2 py-1 text-center text-xs font-medium text-navy">
        {star} Star
      </span>
      <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-navy/10">
        <motion.div
          className="h-full origin-left rounded-full bg-primary"
          initial={reduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={productViewport}
          transition={{ duration: 0.65, delay, ease }}
          style={{ width }}
        />
      </div>
      <span className="w-8 shrink-0 text-right text-sm tabular-nums text-muted-foreground">
        {count}
      </span>
    </div>
  );
}

function ReviewCard({
  review,
  index,
}: {
  review: ProductReview;
  index: number;
}) {
  const reduceMotion = useReducedMotion();
  const [expanded, setExpanded] = useState(false);
  const long = review.body.length > 160;
  const body =
    expanded || !long ? review.body : `${review.body.slice(0, 160).trim()}…`;

  return (
    <motion.article
      className="rounded-[12px] border border-border p-5"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={productViewport}
      transition={{ duration: 0.45, delay: index * 0.08, ease }}
    >
      <p className="flex items-center gap-2 text-sm font-medium text-navy">
        <RatingStars value={review.rating} className="size-4 text-primary" />
        <span className="tabular-nums">{review.rating}/5</span>
      </p>
      <h3 className="mt-3 text-base font-medium text-navy">{review.title}</h3>
      <p className="mt-0.5 text-sm leading-6 text-navy/80">{body}</p>
      {long ? (
        <button
          type="button"
          className="mt-2 cursor-pointer text-sm font-medium text-primary hover:text-primary/80"
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      ) : null}
      <p className="mt-4 text-xs text-muted-foreground">
        {review.author}
        <span className="mx-2 text-border" aria-hidden>
          |
        </span>
        {review.date}
      </p>
    </motion.article>
  );
}

export function MarketplaceProductReviews({
  productName,
}: {
  productName: string;
}) {
  const reduceMotion = useReducedMotion();
  const reviews = placeholderReviews(productName);
  const summary = reviewSummary(reviews);
  const cards = reviews.slice(0, 2);
  const stat = {
    initial: reduceMotion ? false : { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: productViewport,
  };

  return (
    <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start lg:gap-12">
      <div>
        <div className="grid grid-cols-2 gap-3">
          <motion.div
            className="rounded-[12px] bg-muted px-4 py-6 text-center"
            {...stat}
            transition={{ duration: 0.45, ease }}
          >
            <p className="text-2xl font-semibold tabular-nums tracking-[-0.03em] text-navy md:text-3xl">
              {summary.average.toFixed(1)}
            </p>
            <div className="mt-1 flex justify-center">
              <RatingStars value={summary.average} className="size-4" />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {summary.count} reviews
            </p>
          </motion.div>
          <motion.div
            className="rounded-[12px] bg-muted px-4 py-6 text-center"
            {...stat}
            transition={{ duration: 0.45, delay: 0.08, ease }}
          >
            <p className="text-2xl font-semibold tabular-nums tracking-[-0.03em] text-navy md:text-3xl">
              {summary.recommendedPercent}%
            </p>
            <p className="mt-3 text-sm leading-5 text-muted-foreground">
              Recommended this product
            </p>
          </motion.div>
        </div>
        <h3 className="mt-8 text-base font-medium text-navy">Customers say</h3>
        <p className="mt-2 text-sm leading-6 text-navy/80">
          People like the pack size and day-to-day use of {productName}. A few
          mention price and storage as the main drawbacks.
        </p>
        <p className="mt-3 text-sm italic text-muted-foreground">
          A short summary of the sample reviews on this listing.
        </p>
        <Accordion className="mt-5 rounded-[12px] border border-border px-4">
          <AccordionItem value="about-reviews">
            <AccordionTrigger>About these reviews</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              These comments are sample copy for the public shop while live
              reviews are not yet connected.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        <div className="mt-6 space-y-2.5">
          {summary.stars.map((row, index) => (
            <StarRow
              key={row.star}
              star={row.star}
              count={row.count}
              total={summary.count}
              delay={index * 0.06}
            />
          ))}
        </div>
        <Link
          to="/contact"
          className="mt-6 inline-block text-sm font-medium text-primary hover:text-primary/80"
        >
          Ask a question
        </Link>
      </div>
      <div className="space-y-4">
        {cards.map((review, index) => (
          <ReviewCard key={review.id} review={review} index={index} />
        ))}
      </div>
    </div>
  );
}
