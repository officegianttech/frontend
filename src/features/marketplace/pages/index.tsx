import { useSearchParams } from "react-router-dom";
import { MarketplaceCatalog } from "@/features/marketplace/components/marketplace-catalog";
import { MarketplaceCategories } from "@/features/marketplace/components/marketplace-categories";
import { MarketplaceLayout } from "@/features/marketplace/components/marketplace-layout";
import { MarketplaceProductRail } from "@/features/marketplace/components/marketplace-product-rail";
import { toMarketplaceCardProduct } from "@/features/marketplace/lib/products";
import { useMarketplaceProducts } from "@/features/marketplace/services/products";

const RAIL_LIMIT = 18;

export function MarketplacePage() {
  const [params] = useSearchParams();
  const browsing = Boolean(params.get("category") || params.get("sort"));
  const listingsQuery = useMarketplaceProducts({
    sort: "newest",
    limit: RAIL_LIMIT,
  });
  const listings = (listingsQuery.data?.items ?? []).map(
    toMarketplaceCardProduct,
  );
  const listingsError = listingsQuery.isError
    ? "Could not load listings."
    : null;

  return (
    <MarketplaceLayout>
      {browsing ? (
        <MarketplaceCatalog />
      ) : (
        <>
          <MarketplaceCategories />
          <MarketplaceProductRail
            id="best-sellers"
            title="Best sellers"
            products={listings}
            loading={listingsQuery.isPending}
            error={listingsError}
          />
          <MarketplaceProductRail
            id="new-arrivals"
            title="New arrivals"
            products={listings}
            loading={listingsQuery.isPending}
            error={listingsError}
          />
        </>
      )}
    </MarketplaceLayout>
  );
}
