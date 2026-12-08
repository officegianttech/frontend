import { useQueries, useQuery } from "@tanstack/react-query";
import { api } from "@/shared/lib/api";
import type { ApiSuccess } from "@/shared/types/api";
import type {
  MarketplaceProduct,
  MarketplaceProductListParams,
} from "@/features/marketplace/lib/products";

export const marketplaceProductsQueryKey = ["marketplace", "products"] as const;

type PaginatedProducts = {
  items: MarketplaceProduct[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export async function fetchMarketplaceProducts(
  params: MarketplaceProductListParams = {},
) {
  const { data } = await api.get<ApiSuccess<PaginatedProducts>>(
    "/marketplace/products",
    {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 18,
        ...(params.q ? { q: params.q } : {}),
        ...(params.categoryId ? { categoryId: params.categoryId } : {}),
        ...(params.brand ? { brand: params.brand } : {}),
        ...(params.sort ? { sort: params.sort } : {}),
      },
    },
  );
  return data.data;
}

export function useMarketplaceProducts(
  params: MarketplaceProductListParams = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: [...marketplaceProductsQueryKey, "list", params] as const,
    queryFn: () => fetchMarketplaceProducts(params),
    enabled: options?.enabled ?? true,
    staleTime: 30_000,
  });
}

export async function fetchMarketplaceProduct(productId: string) {
  const { data } = await api.get<ApiSuccess<MarketplaceProduct>>(
    `/marketplace/products/${productId}`,
  );
  return data.data;
}

export function useMarketplaceProduct(
  productId: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: [...marketplaceProductsQueryKey, "detail", productId] as const,
    queryFn: () => fetchMarketplaceProduct(productId),
    enabled: options?.enabled ?? Boolean(productId),
    staleTime: 30_000,
  });
}

export function useMarketplaceProductsByIds(ids: string[]) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: [...marketplaceProductsQueryKey, "detail", id] as const,
      queryFn: () => fetchMarketplaceProduct(id),
      enabled: Boolean(id),
      staleTime: 30_000,
    })),
  });
}
