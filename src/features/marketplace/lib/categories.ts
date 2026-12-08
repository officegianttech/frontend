export type MarketplaceCategory = {
  id: string;
  slug: string;
  name: string;
};

export type MarketplaceCategoryGroup = MarketplaceCategory & {
  children: MarketplaceCategory[];
};

export function categoryGroupBySlug(
  groups: MarketplaceCategoryGroup[],
  slug: string,
) {
  return groups.find((group) => group.slug === slug) ?? null;
}
