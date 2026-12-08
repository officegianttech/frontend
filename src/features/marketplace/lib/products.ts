import type { HomeProduct } from "@/features/home/data";
import type { CartProduct } from "@/features/marketplace/lib/cart";

export type MarketplaceProductCategory = {
  id: string;
  slug: string;
  name: string;
  parent: {
    id: string;
    slug: string;
    name: string;
  } | null;
};

export type MarketplaceProduct = {
  id: string;
  name: string;
  brand: string;
  sku: string;
  description: string;
  unit: string;
  unitsPerSell: number | null;
  unitLabel: string;
  unitPrice: number;
  compareAtPrice: number | null;
  saleStartsAt: string | null;
  saleEndsAt: string | null;
  minOrderQty: number;
  images: string[];
  leadTimeDays: number;
  stock: number;
  category: MarketplaceProductCategory | null;
  createdAt: string;
  updatedAt: string;
};

export type MarketplaceCardProduct = {
  id: string;
  name: string;
  detail: string;
  price: number;
  image: string | null;
  categorySlug: string | null;
};

export type MarketplaceProductListParams = {
  page?: number;
  limit?: number;
  q?: string;
  categoryId?: string;
  brand?: string;
  sort?: "newest" | "name-asc" | "name-desc" | "price-low" | "price-high";
};

export function toMarketplaceCardProduct(
  product: MarketplaceProduct,
): MarketplaceCardProduct {
  return {
    id: product.id,
    name: product.name,
    detail: product.unitLabel.trim(),
    price: product.unitPrice,
    image: product.images[0] ?? null,
    categorySlug: product.category?.parent?.slug ?? product.category?.slug ?? null,
  };
}

export function toHomeProduct(product: MarketplaceProduct): HomeProduct {
  return {
    slug: product.id,
    name: product.name,
    detail: product.unitLabel.trim(),
    price: product.unitPrice,
    categorySlug:
      product.category?.parent?.slug ?? product.category?.slug ?? "supplies",
    categoryName:
      product.category?.parent?.name ?? product.category?.name ?? "Marketplace",
  };
}

export function toCartProduct(product: MarketplaceProduct): CartProduct {
  const home = toHomeProduct(product);
  return {
    id: product.id,
    name: product.name,
    detail: product.unitLabel.trim(),
    price: product.unitPrice,
    image: product.images[0] ?? null,
    categorySlug: home.categorySlug,
    categoryName: home.categoryName,
  };
}

export const marketplaceProductIdPattern = /^[a-f\d]{24}$/i;
