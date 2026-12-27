import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import {
  RedirectIfAuthenticated,
  RequireMarketplaceAuth,
} from "@/features/auth/components/auth-guard";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { ConfirmEmailPage } from "@/features/auth/pages/confirm-email";
import { ForgotPasswordPage } from "@/features/auth/pages/forgot-password";
import { LoginPage } from "@/features/auth/pages/login";
import { SignupPage } from "@/features/auth/pages/signup";
import { MarketplacePage } from "@/features/marketplace/pages";
import { MarketplaceCartPage } from "@/features/marketplace/pages/cart";
import { MarketplaceCheckoutPage } from "@/features/marketplace/pages/checkout";
import { MarketplaceCheckoutConfirmationPage } from "@/features/marketplace/pages/checkout-confirmation";
import { MarketplaceCheckoutSuccessPage } from "@/features/marketplace/pages/checkout-success";
import { MarketplaceProductPage as PublicMarketplaceProductPage } from "@/features/marketplace/pages/product";
import { MarketplaceAccountPage } from "@/features/marketplace/pages/account";
import { TrackOrdersPage } from "@/features/marketplace/pages/track-orders";
import { TooltipProvider } from "@/shared/components/ui/tooltip";

function LegacyMarketplaceRedirect() {
  const { pathname, search, hash } = useLocation();
  const rest = pathname.replace(/^\/marketplace/, "") || "/";
  const suffix = rest.startsWith("/") ? rest : `/${rest}`;
  return <Navigate to={`${suffix}${search}${hash}`} replace />;
}

export default function App() {
  return (
    <TooltipProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<RedirectIfAuthenticated />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            </Route>
          </Route>
          <Route element={<AuthLayout />}>
            <Route path="/confirm-email" element={<ConfirmEmailPage />} />
          </Route>
          <Route element={<RequireMarketplaceAuth />}>
            <Route path="/account" element={<MarketplaceAccountPage />} />
            <Route path="/checkout" element={<MarketplaceCheckoutPage />} />
            <Route
              path="/checkout/success"
              element={<MarketplaceCheckoutSuccessPage />}
            />
          </Route>
          <Route path="/" element={<MarketplacePage />} />
          <Route path="/cart" element={<MarketplaceCartPage />} />
          <Route
            path="/checkout/confirmation"
            element={<MarketplaceCheckoutConfirmationPage />}
          />
          <Route path="/track-orders" element={<TrackOrdersPage />} />
          <Route path="/marketplace" element={<LegacyMarketplaceRedirect />} />
          <Route path="/marketplace/*" element={<LegacyMarketplaceRedirect />} />
          <Route path="/:slug" element={<PublicMarketplaceProductPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  );
}
