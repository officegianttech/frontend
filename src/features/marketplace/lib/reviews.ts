export type ProductReview = {
  id: string;
  rating: number;
  title: string;
  pros: string[];
  cons: string[];
  body: string;
  author: string;
  date: string;
};

export type ReviewSummary = {
  average: number;
  count: number;
  recommendedPercent: number;
  aspects: { label: string; value: number }[];
  stars: { star: number; count: number }[];
};

export function placeholderReviews(productName: string): ProductReview[] {
  return [
    {
      id: "r1",
      rating: 5,
      title: `Reliable ${productName} for the office`,
      pros: ["Arrived complete", "Easy to use"],
      cons: ["Packaging"],
      body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. The pack was complete, and it has been straightforward to put into daily use around the office.",
      author: "Ada",
      date: "14 August 2026",
    },
    {
      id: "r2",
      rating: 5,
      title: "Does what we needed",
      pros: ["Good quality", "Fair pack size"],
      cons: ["Price"],
      body: "It is quite an investment, but it is well worth it for our team. We use it every day, and it has replaced a mix of smaller orders we used to place.",
      author: "Chidi",
      date: "31 August 2026",
    },
    {
      id: "r3",
      rating: 4,
      title: "Solid everyday choice",
      pros: ["Consistent"],
      cons: ["Could be cheaper"],
      body: "A dependable option for restocking. We would order again, though the price is a little high for how often we buy it.",
      author: "Ngozi",
      date: "2 September 2026",
    },
    {
      id: "r4",
      rating: 5,
      title: "Happy with the pack",
      pros: ["Convenient pack"],
      cons: ["Storage size"],
      body: "The pack size suits a small office. We keep a spare on the shelf and have not had to reorder sooner than expected.",
      author: "Tunde",
      date: "18 September 2026",
    },
    {
      id: "r5",
      rating: 3,
      title: "Fine, not special",
      pros: ["Available"],
      cons: ["Ordinary"],
      body: "It works, and that is enough for now. Nothing stood out either way after a few weeks of use.",
      author: "Amaka",
      date: "4 October 2026",
    },
    {
      id: "r6",
      rating: 4,
      title: "Would order again",
      pros: ["Useful"],
      cons: ["Lead time"],
      body: "We will keep this on the regular list. Delivery took a little longer than we hoped, but the product itself is fine.",
      author: "Ibrahim",
      date: "21 October 2026",
    },
  ];
}

export function reviewSummary(reviews: ProductReview[]): ReviewSummary {
  const count = reviews.length;
  const average =
    count === 0
      ? 0
      : Math.round(
          (reviews.reduce((sum, review) => sum + review.rating, 0) / count) * 10,
        ) / 10;
  const recommended = reviews.filter((review) => review.rating >= 4).length;

  return {
    average,
    count,
    recommendedPercent:
      count === 0 ? 0 : Math.round((recommended / count) * 100),
    aspects: [
      { label: "Quality", value: Math.min(5, Math.round((average + 0.1) * 10) / 10) },
      { label: "Value", value: Math.max(1, Math.round((average - 0.1) * 10) / 10) },
    ],
    stars: [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: reviews.filter((review) => Math.round(review.rating) === star)
        .length,
    })),
  };
}
