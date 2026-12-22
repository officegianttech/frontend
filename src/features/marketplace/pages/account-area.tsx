import { MarketplaceLayout } from "@/features/marketplace/components/marketplace-layout";

function AccountAreaPage({ title }: { title: string }) {
  return (
    <MarketplaceLayout mainClassName="mx-auto max-w-marketplace px-4 py-12 md:px-6">
      <h1 className="text-xl font-medium tracking-[-0.03em] md:text-3xl">{title}</h1>
    </MarketplaceLayout>
  );
}

export function MarketplaceAccountPage() {
  return <AccountAreaPage title="Account" />;
}

export function MarketplaceOrdersPage() {
  return <AccountAreaPage title="Orders" />;
}

export function MarketplaceBrowsingHistoryPage() {
  return <AccountAreaPage title="Browsing History" />;
}

export function MarketplaceFavoritesPage() {
  return <AccountAreaPage title="Favorites" />;
}
