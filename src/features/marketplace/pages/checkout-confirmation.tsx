import { Navigate } from "react-router-dom";

export function MarketplaceCheckoutConfirmationPage() {
  return <Navigate to="/checkout/success" replace />;
}
