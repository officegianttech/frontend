import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/shared/lib/api";
import type { ApiSuccess } from "@/shared/types/api";

export type TrackedOrderStepState = "done" | "current" | "upcoming";

export type TrackedOrderCurrentStatus =
  | "confirmed"
  | "processing"
  | "dispatched"
  | "delivered"
  | "cancelled";

export type TrackedOrderStep = {
  id: "confirmed" | "processing" | "dispatched" | "delivered";
  title: string;
  at: string | null;
  state: TrackedOrderStepState;
};

export type TrackedOrderLine = {
  productId: string;
  name: string;
  imageUrl: string;
  quantity: number;
  lineTotal: number;
};

export type TrackedMarketplaceOrder = {
  orderNumber: string;
  placedAt: string;
  paidBy: string;
  channel: string;
  currentStatus: TrackedOrderCurrentStatus;
  steps: TrackedOrderStep[];
  buyerName: string;
  phone: string;
  notes: string;
  deliveryAddress: {
    line1: string;
    line2: string;
    city: string;
    state: string;
    phone: string;
  };
  lines: TrackedOrderLine[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  vat: number;
  total: number;
  currency: string;
};

export const trackMarketplaceOrderSchema = z.object({
  orderNumber: z.string().trim().min(1, "Order number is required"),
  email: z.email("Enter a valid email"),
});

export type TrackMarketplaceOrderInput = z.infer<
  typeof trackMarketplaceOrderSchema
>;

export function useTrackMarketplaceOrder() {
  return useMutation({
    mutationFn: async (input: TrackMarketplaceOrderInput) => {
      const { data } = await api.post<ApiSuccess<TrackedMarketplaceOrder>>(
        "/marketplace/orders/track",
        input,
      );
      return data.data;
    },
  });
}
