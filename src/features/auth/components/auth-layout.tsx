import { MarketplaceLayout } from "@/features/marketplace/components/marketplace-layout";
import { AuthPageTransition } from "@/features/auth/components/auth-page-transition";

export function AuthLayout() {
  return (
    <MarketplaceLayout mainClassName="flex min-h-[90vh] flex-col items-center px-4 pt-36 pb-16">
      <div className="w-full max-w-lg">
        <AuthPageTransition />
      </div>
    </MarketplaceLayout>
  );
}
