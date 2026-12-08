import type { Icon } from "@phosphor-icons/react";
import {
  Archive,
  Armchair,
  Coffee,
  DesktopTower,
  Notebook,
  PencilLine,
  Printer,
  SprayBottle,
} from "@phosphor-icons/react";

export type HomeCategory = {
  slug: string;
  name: string;
  icon: Icon;
};

export type HomeProduct = {
  slug: string;
  name: string;
  detail: string;
  price: number;
  categorySlug: string;
  categoryName: string;
};

export const homeCategories: HomeCategory[] = [
  { slug: "paper-notebooks", name: "Paper & Notebooks", icon: Notebook },
  { slug: "writing-correction", name: "Writing & Correction", icon: PencilLine },
  { slug: "printing-consumables", name: "Printing & Consumables", icon: Printer },
  { slug: "computers-accessories", name: "Computers & Accessories", icon: DesktopTower },
  { slug: "office-furniture", name: "Office Furniture", icon: Armchair },
  { slug: "hygiene-cleaning", name: "Hygiene & Cleaning", icon: SprayBottle },
  { slug: "breakroom-pantry", name: "Breakroom & Pantry", icon: Coffee },
  { slug: "filing-organisation", name: "Filing & Organisation", icon: Archive },
];

/** Preview catalog for the public pages until the live marketplace is wired up. */
export const homeProducts: HomeProduct[] = [
  {
    slug: "a4-copy-paper",
    name: "A4 copy paper",
    detail: "5 reams",
    price: 18500,
    categorySlug: "paper-notebooks",
    categoryName: "Paper & Notebooks",
  },
  {
    slug: "ballpoint-pens",
    name: "Ballpoint pens",
    detail: "Box of 50",
    price: 4200,
    categorySlug: "writing-correction",
    categoryName: "Writing & Correction",
  },
  {
    slug: "black-ink-cartridge",
    name: "Black ink cartridge",
    detail: "Single pack",
    price: 14600,
    categorySlug: "printing-consumables",
    categoryName: "Printing & Consumables",
  },
  {
    slug: "wireless-desk-set",
    name: "Wireless keyboard and mouse",
    detail: "Desk set",
    price: 28500,
    categorySlug: "computers-accessories",
    categoryName: "Computers & Accessories",
  },
  {
    slug: "mesh-task-chair",
    name: "Mesh task chair",
    detail: "Black",
    price: 87500,
    categorySlug: "office-furniture",
    categoryName: "Office Furniture",
  },
  {
    slug: "hand-sanitiser",
    name: "Hand sanitiser",
    detail: "12 pack",
    price: 9600,
    categorySlug: "hygiene-cleaning",
    categoryName: "Hygiene & Cleaning",
  },
  {
    slug: "instant-coffee",
    name: "Instant coffee",
    detail: "200 sachets",
    price: 22000,
    categorySlug: "breakroom-pantry",
    categoryName: "Breakroom & Pantry",
  },
  {
    slug: "lever-arch-files",
    name: "Lever arch files",
    detail: "Pack of 10",
    price: 7500,
    categorySlug: "filing-organisation",
    categoryName: "Filing & Organisation",
  },
];

export const companyControls = [
  {
    title: "Request and approve",
    body: "Someone asks for supplies. Someone else signs off before it becomes an order.",
  },
  {
    title: "Invoices",
    body: "Each company order closes with an invoice the business can pay and file.",
  },
  {
    title: "Budgets and spend",
    body: "See what the office is buying, and keep it inside the amount you set.",
  },
  {
    title: "Branches and roles",
    body: "Send orders to more than one office, and decide who can request or approve.",
  },
];

export const orderSteps = [
  {
    title: "Browse the marketplace",
    body: "Find paper, technology, furniture, and the rest of the office list.",
  },
  {
    title: "Pay with a personal account",
    body: "Create an account when you are ready to check out.",
  },
  {
    title: "We deliver it",
    body: "The order goes from the supplier to the address you give.",
  },
];

export const homeQuestions = [
  {
    q: "What is the difference between a personal account and a company account?",
    a: "A personal account is for buying on the marketplace. A company account adds requests, approvals, invoices, budgets, and delivery to more than one office.",
  },
  {
    q: "Where do I browse products?",
    a: "The marketplace is a separate page. Anyone can open it and look through categories and products. You sign in when you want to buy.",
  },
  {
    q: "How does payment work?",
    a: "Personal orders are paid at checkout. Company orders are invoiced to the business.",
  },
  {
    q: "Where do you deliver?",
    a: "Delivery uses the address on the order. The marketplace shows what is available for that address at checkout.",
  },
  {
    q: "I want to sell, or deliver orders.",
    a: "Suppliers apply to list products. Riders deliver those orders. Both start from the links at the bottom of this page.",
  },
];

export function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function marketplacePath(categorySlug?: string) {
  if (!categorySlug) return "/marketplace";
  return `/marketplace?category=${categorySlug}`;
}

export function marketplaceProductPath(slug: string) {
  return `/marketplace/${slug}`;
}

const LIVE_PRODUCTS_KEY = "og-marketplace-live-products-v1";
const liveProducts = new Map<string, HomeProduct>();
let liveProductsHydrated = false;

function hydrateLiveProducts() {
  if (liveProductsHydrated || typeof sessionStorage === "undefined") {
    return;
  }

  liveProductsHydrated = true;

  try {
    const raw = sessionStorage.getItem(LIVE_PRODUCTS_KEY);
    if (!raw) {
      return;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return;
    }

    for (const item of parsed) {
      if (
        item &&
        typeof item === "object" &&
        "slug" in item &&
        typeof item.slug === "string" &&
        "name" in item &&
        typeof item.name === "string" &&
        "detail" in item &&
        typeof item.detail === "string" &&
        "price" in item &&
        typeof item.price === "number" &&
        "categorySlug" in item &&
        typeof item.categorySlug === "string" &&
        "categoryName" in item &&
        typeof item.categoryName === "string"
      ) {
        liveProducts.set(item.slug, item as HomeProduct);
      }
    }
  } catch {
    liveProducts.clear();
  }
}

function persistLiveProducts() {
  if (typeof sessionStorage === "undefined") {
    return;
  }

  sessionStorage.setItem(
    LIVE_PRODUCTS_KEY,
    JSON.stringify([...liveProducts.values()]),
  );
}

export function rememberHomeProduct(product: HomeProduct) {
  hydrateLiveProducts();
  liveProducts.set(product.slug, product);
  persistLiveProducts();
}

export function getHomeProduct(slug: string) {
  hydrateLiveProducts();
  return liveProducts.get(slug) ?? homeProducts.find((product) => product.slug === slug);
}

export function relatedHomeProducts(product: HomeProduct) {
  const sameCategory = homeProducts.filter(
    (item) =>
      item.slug !== product.slug && item.categorySlug === product.categorySlug,
  );
  const other = homeProducts.filter(
    (item) =>
      item.slug !== product.slug && item.categorySlug !== product.categorySlug,
  );

  return [...sameCategory, ...other];
}
