import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import axios from "axios";
import {
  CART_STORAGE_KEY,
  cartItemCount,
  cartProductsEqual,
  cartShipping,
  cartSubtotal,
  cartVat,
  clampCartQuantity,
  couponDiscount,
  parseStoredCart,
  resolveCoupon,
  type CartProduct,
  type MarketplaceCartLine,
  type MarketplaceCoupon,
  type ResolvedCartLine,
} from "@/features/marketplace/lib/cart";
import { toCartProduct } from "@/features/marketplace/lib/products";
import { useMarketplaceProductsByIds } from "@/features/marketplace/services/products";

function isNotFoundError(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 404;
}

type MarketplaceCartContextValue = {
  lines: ResolvedCartLine[];
  isHydrating: boolean;
  itemCount: number;
  subtotal: number;
  discount: number;
  vat: number;
  shipping: number;
  total: number;
  coupon: MarketplaceCoupon | null;
  addItem: (product: CartProduct, quantity?: number) => void;
  setQuantity: (slug: string, quantity: number) => void;
  removeItem: (slug: string) => void;
  clearCart: () => void;
  applyCoupon: (
    code: string,
  ) => { ok: true } | { ok: false; message: string };
  removeCoupon: () => void;
};

const MarketplaceCartContext =
  createContext<MarketplaceCartContextValue | null>(null);

function persist(lines: MarketplaceCartLine[], couponCode: string | null) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify({ lines, couponCode }),
  );
}

function emptyCart() {
  return { lines: [] as MarketplaceCartLine[], couponCode: null as string | null };
}

function readCart() {
  if (typeof window === "undefined") {
    return emptyCart();
  }

  const raw = window.localStorage.getItem(CART_STORAGE_KEY);
  if (raw == null) {
    return emptyCart();
  }

  return parseStoredCart(raw) ?? emptyCart();
}

export function MarketplaceCartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<MarketplaceCartLine[]>(
    () => readCart().lines,
  );
  const [couponCode, setCouponCode] = useState<string | null>(
    () => readCart().couponCode,
  );

  const productIds = useMemo(
    () => [...new Set(lines.map((line) => line.slug))],
    [lines],
  );
  const liveQueries = useMarketplaceProductsByIds(productIds);
  const liveSignature = liveQueries
    .map(
      (query, index) =>
        `${productIds[index]}:${query.status}:${query.dataUpdatedAt}:${query.isError ? "e" : ""}`,
    )
    .join("|");

  useEffect(() => {
    persist(lines, couponCode);
  }, [lines, couponCode]);

  useEffect(() => {
    if (productIds.length === 0) {
      return;
    }

    const liveById = new Map(
      productIds.map((id, index) => [id, liveQueries[index]]),
    );
    let changed = false;
    const next: MarketplaceCartLine[] = [];

    for (const line of lines) {
      const query = liveById.get(line.slug);
      if (query?.isError && isNotFoundError(query.error)) {
        changed = true;
        continue;
      }

      if (query?.data) {
        const product = toCartProduct(query.data);
        if (!cartProductsEqual(line.product, product)) {
          changed = true;
          next.push({ ...line, product });
          continue;
        }
      }

      next.push(line);
    }

    if (changed) {
      persist(next, couponCode);
      setLines(next);
    }
  }, [couponCode, lines, liveQueries, liveSignature, productIds]);

  const addItem = useCallback((product: CartProduct, quantity = 1) => {
    const add = clampCartQuantity(quantity);
    setLines((current) => {
      const existing = current.find((line) => line.slug === product.id);
      const next = existing
        ? current.map((line) =>
            line.slug === product.id
              ? { ...line, quantity: clampCartQuantity(line.quantity + add), product }
              : line,
          )
        : [...current, { slug: product.id, quantity: add, product }];
      persist(next, couponCode);
      return next;
    });
  }, [couponCode]);

  const setQuantity = useCallback((slug: string, quantity: number) => {
    setLines((current) => {
      const next =
        quantity < 1
          ? current.filter((line) => line.slug !== slug)
          : current.map((line) =>
              line.slug === slug
                ? { ...line, quantity: clampCartQuantity(quantity) }
                : line,
            );
      persist(next, couponCode);
      return next;
    });
  }, [couponCode]);

  const removeItem = useCallback((slug: string) => {
    setLines((current) => {
      const next = current.filter((line) => line.slug !== slug);
      persist(next, couponCode);
      return next;
    });
  }, [couponCode]);

  const clearCart = useCallback(() => {
    persist([], null);
    setCouponCode(null);
    setLines([]);
  }, []);

  const applyCoupon = useCallback((code: string) => {
    if (lines.length === 0) {
      return { ok: false as const, message: "Add items before applying a code." };
    }

    const coupon = resolveCoupon(code);
    if (!coupon) {
      return { ok: false as const, message: "That code is not valid." };
    }

    setCouponCode(coupon.code);
    persist(lines, coupon.code);
    return { ok: true as const };
  }, [lines]);

  const removeCoupon = useCallback(() => {
    setCouponCode(null);
    persist(lines, null);
  }, [lines]);

  const resolved = useMemo(() => {
    const liveById = new Map(
      productIds.map((id, index) => [id, liveQueries[index]]),
    );

    return lines.flatMap((line) => {
      const query = liveById.get(line.slug);
      if (query?.isError && isNotFoundError(query.error)) {
        return [];
      }

      const product = query?.data
        ? toCartProduct(query.data)
        : line.product;

      return [
        {
          ...line,
          quantity: clampCartQuantity(line.quantity),
          product,
        },
      ];
    });
  }, [lines, liveQueries, productIds]);
  const isHydrating = liveQueries.some((query) => query.isPending);
  const subtotal = useMemo(() => cartSubtotal(resolved), [resolved]);
  const coupon = useMemo(
    () => (couponCode ? resolveCoupon(couponCode) : null),
    [couponCode],
  );
  const discount = useMemo(
    () => couponDiscount(subtotal, coupon),
    [subtotal, coupon],
  );
  const taxable = Math.max(0, subtotal - discount);
  const vat = useMemo(() => cartVat(taxable), [taxable]);
  const itemCount = cartItemCount(resolved);
  const shipping = cartShipping(itemCount);

  const value = useMemo(
    () => ({
      lines: resolved,
      isHydrating,
      itemCount,
      subtotal,
      discount,
      vat,
      shipping,
      total: taxable + vat + shipping,
      coupon,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      removeCoupon,
    }),
    [
      resolved,
      isHydrating,
      itemCount,
      subtotal,
      discount,
      vat,
      shipping,
      taxable,
      coupon,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      removeCoupon,
    ],
  );

  return (
    <MarketplaceCartContext.Provider value={value}>
      {children}
    </MarketplaceCartContext.Provider>
  );
}

export function useMarketplaceCart() {
  const context = useContext(MarketplaceCartContext);
  if (!context) {
    throw new Error("useMarketplaceCart must be used within MarketplaceCartProvider");
  }
  return context;
}
