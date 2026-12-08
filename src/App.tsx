import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import {
  RedirectIfAuthenticated,
  RequireMarketplaceAuth,
} from "@/features/auth/components/auth-guard";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { ForgotPasswordPage } from "@/features/auth/pages/forgot-password";
import { LoginPage } from "@/features/auth/pages/login";
import { SignupPage } from "@/features/auth/pages/signup";
import { BookDemoPage } from "@/features/landing-page/book-demo/pages";
import { HomePage } from "@/features/landing-page/home/pages";
import {
  AboutPage,
  BlogPage,
  ContactPage,
  CustomerSupportPage as PublicSupportPage,
  GuidesPage,
  CookiesPage,
  PrivacyPolicyPage,
  TermsOfUsePage,
} from "@/features/home/pages/info";
import { MarketplacePage } from "@/features/marketplace/pages";
import { MarketplaceCartPage } from "@/features/marketplace/pages/cart";
import { MarketplaceCheckoutPage } from "@/features/marketplace/pages/checkout";
import { MarketplaceCheckoutConfirmationPage } from "@/features/marketplace/pages/checkout-confirmation";
import { MarketplaceCheckoutSuccessPage } from "@/features/marketplace/pages/checkout-success";
import { MarketplaceProductPage as PublicMarketplaceProductPage } from "@/features/marketplace/pages/product";
import { MarketplaceAccountPage } from "@/features/marketplace/pages/account";
import { TrackOrdersPage } from "@/features/marketplace/pages/track-orders";
import { TooltipProvider } from "@/shared/components/ui/tooltip";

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
          <Route element={<RequireMarketplaceAuth />}>
            <Route path="/account" element={<MarketplaceAccountPage />} />
            <Route
              path="/marketplace/checkout"
              element={<MarketplaceCheckoutPage />}
            />
            <Route
              path="/marketplace/checkout/success"
              element={<MarketplaceCheckoutSuccessPage />}
            />
          </Route>
          <Route path="/" element={<HomePage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/marketplace/cart" element={<MarketplaceCartPage />} />
          <Route
            path="/marketplace/checkout/confirmation"
            element={<MarketplaceCheckoutConfirmationPage />}
          />
          <Route
            path="/marketplace/:slug"
            element={<PublicMarketplaceProductPage />}
          />
          <Route path="/track-orders" element={<TrackOrdersPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/book-a-demo" element={<BookDemoPage />} />
          <Route
            path="/speak-to-sales"
            element={<Navigate to="/book-a-demo" replace />}
          />
          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/support" element={<PublicSupportPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsOfUsePage />} />
          <Route path="/cookies" element={<CookiesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  );
}
