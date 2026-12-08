export const PREVIEW_ORDER_STORAGE_KEY = "og-marketplace-preview-order";

export type PreviewPayment = "card" | "transfer";

export type PreviewOrderLine = {
  slug: string;
  name: string;
  quantity: number;
  price: number;
  image: string | null;
  categorySlug: string;
};

export type PreviewOrder = {
  id: string;
  placedAt: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  notes: string;
  payment: PreviewPayment;
  subtotal: number;
  discount: number;
  couponCode: string | null;
  shipping: number;
  vat: number;
  total: number;
  lines: PreviewOrderLine[];
};

export function createPreviewOrderId() {
  const n = Math.floor(100_000 + Math.random() * 900_000);
  return `OG-${n}`;
}

export function savePreviewOrder(order: PreviewOrder) {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(
    PREVIEW_ORDER_STORAGE_KEY,
    JSON.stringify(order),
  );
}

export function readPreviewOrder(): PreviewOrder | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.sessionStorage.getItem(PREVIEW_ORDER_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !("id" in parsed)) {
      return null;
    }

    return parsed as PreviewOrder;
  } catch {
    return null;
  }
}
