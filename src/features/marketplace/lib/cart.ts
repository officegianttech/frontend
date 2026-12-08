/** Nigerian VAT. */
export const VAT_RATE = 0.075;

/** Flat delivery fee shown on cart and checkout. */
export const SHIPPING_FEE = 3_000;

export function cartShipping(itemCount: number) {
  return itemCount > 0 ? SHIPPING_FEE : 0;
}

export const CART_STORAGE_KEY = "og-marketplace-cart-v3";

export type MarketplaceCoupon = {
  code: string;
  label: string;
  type: "percent" | "fixed";
  value: number;
};

export const DEMO_COUPONS: MarketplaceCoupon[] = [
  { code: "OGSAVE10", label: "10% off", type: "percent", value: 10 },
  { code: "OFFICE5K", label: "NGN 5,000 off", type: "fixed", value: 5_000 },
];

export function resolveCoupon(raw: string): MarketplaceCoupon | null {
  const code = raw.trim().toUpperCase();
  if (!code) {
    return null;
  }

  return DEMO_COUPONS.find((coupon) => coupon.code === code) ?? null;
}

export function couponDiscount(
  subtotal: number,
  coupon: MarketplaceCoupon | null,
) {
  if (!coupon || subtotal <= 0) {
    return 0;
  }

  if (coupon.type === "percent") {
    return Math.min(subtotal, Math.round((subtotal * coupon.value) / 100));
  }

  return Math.min(subtotal, coupon.value);
}

export type StoredCart = {
  lines: MarketplaceCartLine[];
  couponCode: string | null;
};

export type CartProduct = {
  id: string;
  name: string;
  detail: string;
  price: number;
  image: string | null;
  categorySlug: string;
  categoryName: string;
};

export type MarketplaceCartLine = {
  slug: string;
  quantity: number;
  product: CartProduct;
};

export type ResolvedCartLine = MarketplaceCartLine;

export function clampCartQuantity(quantity: number) {
  return Math.min(99, Math.max(1, Math.round(quantity)));
}

export function lineTotal(price: number, quantity: number) {
  return price * quantity;
}

export function resolveCartLines(
  lines: MarketplaceCartLine[],
): ResolvedCartLine[] {
  return lines.map((line) => ({
    ...line,
    quantity: clampCartQuantity(line.quantity),
  }));
}

export function cartItemCount(lines: MarketplaceCartLine[]) {
  return resolveCartLines(lines).reduce((sum, line) => sum + line.quantity, 0);
}

export function cartSubtotal(lines: MarketplaceCartLine[]) {
  return resolveCartLines(lines).reduce(
    (sum, line) => sum + lineTotal(line.product.price, line.quantity),
    0,
  );
}

export function cartVat(subtotal: number) {
  return Math.round(subtotal * VAT_RATE);
}

export function formatCartMoney(amount: number) {
  return `NGN ${amount.toLocaleString("en-NG")}`;
}

export function cartProductsEqual(left: CartProduct, right: CartProduct) {
  return (
    left.id === right.id &&
    left.name === right.name &&
    left.detail === right.detail &&
    left.price === right.price &&
    left.image === right.image &&
    left.categorySlug === right.categorySlug &&
    left.categoryName === right.categoryName
  );
}

function parseCartProduct(value: unknown): CartProduct | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const item = value as Record<string, unknown>;
  if (
    typeof item.id !== "string" ||
    typeof item.name !== "string" ||
    typeof item.detail !== "string" ||
    typeof item.price !== "number" ||
    !Number.isFinite(item.price) ||
    typeof item.categorySlug !== "string" ||
    typeof item.categoryName !== "string"
  ) {
    return null;
  }

  const image = item.image;
  if (image !== null && typeof image !== "string") {
    return null;
  }

  return {
    id: item.id,
    name: item.name,
    detail: item.detail,
    price: item.price,
    image,
    categorySlug: item.categorySlug,
    categoryName: item.categoryName,
  };
}

function parseLines(value: unknown): MarketplaceCartLine[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const lines: MarketplaceCartLine[] = [];
  for (const item of value) {
    if (
      !item ||
      typeof item !== "object" ||
      !("quantity" in item) ||
      typeof item.quantity !== "number" ||
      !Number.isFinite(item.quantity)
    ) {
      continue;
    }

    const product = parseCartProduct(
      "product" in item ? item.product : undefined,
    );
    if (!product) {
      continue;
    }

    lines.push({
      slug: product.id,
      quantity: clampCartQuantity(item.quantity),
      product,
    });
  }
  return lines;
}

export function parseStoredCart(raw: string): StoredCart | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const lines = parseLines(parsed);
      return lines ? { lines, couponCode: null } : null;
    }

    if (parsed && typeof parsed === "object" && "lines" in parsed) {
      const lines = parseLines(parsed.lines);
      if (!lines) {
        return null;
      }

      const couponCode =
        "couponCode" in parsed && typeof parsed.couponCode === "string"
          ? parsed.couponCode
          : null;

      return { lines, couponCode };
    }

    return null;
  } catch {
    return null;
  }
}
