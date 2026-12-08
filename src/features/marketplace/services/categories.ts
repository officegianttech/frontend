import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/lib/api";
import type { ApiSuccess } from "@/shared/types/api";
import type { MarketplaceCategoryGroup } from "@/features/marketplace/lib/categories";

export const marketplaceCategoriesQueryKey = [
  "marketplace",
  "categories",
] as const;

type CategoriesResponse = {
  groups: MarketplaceCategoryGroup[];
};

export async function fetchMarketplaceCategories() {
  const { data } = await api.get<ApiSuccess<CategoriesResponse>>(
    "/marketplace/categories",
  );
  return data.data.groups;
}

export function useMarketplaceCategories() {
  return useQuery({
    queryKey: marketplaceCategoriesQueryKey,
    queryFn: fetchMarketplaceCategories,
    staleTime: 5 * 60_000,
  });
}
