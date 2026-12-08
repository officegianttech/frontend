import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/shared/lib/api";
import type { ApiSuccess } from "@/shared/types/api";

export type MarketplaceCheckoutAddressInput = {
  label: string;
  line1: string;
  line2?: string;
  city?: string;
  state?: string;
  lat: number;
  lng: number;
};

export type CreateMarketplaceCheckoutInput = {
  lines: { productId: string; quantity: number }[];
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company?: string;
  notes?: string;
  address: MarketplaceCheckoutAddressInput;
};

export type MarketplaceCheckoutStart = {
  checkoutId: string;
  reference: string;
  authorizationUrl: string;
  accessCode: string;
  publicKey: string;
  amount: number;
  amountKobo: number;
  currency: string;
  customerEmail: string;
};

export type MarketplacePaidOrderLine = {
  productId: string;
  name: string;
  sku: string;
  categoryName: string;
  imageUrl: string;
  unitLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type MarketplacePaidOrder = {
  id: string;
  orderNumber: string;
  status: string;
  placedAt: string;
  buyer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    company: string;
  };
  deliveryAddress: {
    label: string;
    line1: string;
    line2: string;
    city: string;
    state: string;
    phone: string;
  };
  notes: string;
  lines: MarketplacePaidOrderLine[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  vat: number;
  total: number;
  currency: string;
};

export type MarketplaceCheckoutStatus = {
  status: "processing" | "paid" | "failed" | "expired";
  reference: string;
  amount: number;
  currency: string;
  failureReason: string | null;
  order: MarketplacePaidOrder | null;
};

export function useCreateMarketplaceCheckout() {
  return useMutation({
    mutationFn: async (input: CreateMarketplaceCheckoutInput) => {
      const { data } = await api.post<ApiSuccess<MarketplaceCheckoutStart>>(
        "/marketplace/checkout",
        input,
      );
      return data.data;
    },
  });
}

export function useMarketplaceCheckoutStatus(reference: string | null) {
  return useQuery({
    queryKey: ["marketplace", "checkout", reference],
    enabled: Boolean(reference),
    refetchInterval: (query) =>
      query.state.data?.status === "processing" ? 2000 : false,
    queryFn: async () => {
      const { data } = await api.get<ApiSuccess<MarketplaceCheckoutStatus>>(
        "/marketplace/checkout",
        { params: { reference } },
      );
      return data.data;
    },
  });
}
