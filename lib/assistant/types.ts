import type { Product } from "@/Services/Prodcuts/GetAllProducts";

export type AssistantRole = "user" | "assistant";

export type AssistantHistoryItem = {
  role: AssistantRole;
  content: string;
};

export type AssistantGuestCartItem = {
  productId: string;
  count: number;
  title?: string;
  price?: number;
  imageCover?: string;
};

export type AssistantContext = {
  pathname?: string;
  productId?: string;
};

export type AssistantRequestBody = {
  message: string;
  history?: AssistantHistoryItem[];
  context?: AssistantContext;
  guestCart?: AssistantGuestCartItem[];
};

export type AssistantProductCard = {
  id: string;
  title: string;
  imageCover: string;
  price: number;
  priceAfterDiscount?: number;
  ratingsAverage: number;
  ratingsQuantity: number;
  categoryName?: string;
  brandName?: string;
};

export type AssistantResponse = {
  reply: string;
  products?: AssistantProductCard[];
  suggestions?: string[];
};

export type AssistantIntentKind =
  | "search"
  | "recommend"
  | "compare"
  | "cart"
  | "help"
  | "product_context"
  | "greeting";

export type AssistantFilters = {
  maxPrice?: number;
  minPrice?: number;
  minRating?: number;
  categoryKeywords: string[];
  brandKeywords: string[];
  keywords: string[];
  gaming?: boolean;
  limit: number;
};

export type ParsedIntent = {
  kind: AssistantIntentKind;
  filters: AssistantFilters;
  compareTerms: string[];
  raw: string;
};

export type CartSummaryLine = {
  title: string;
  count: number;
  price?: number;
  productId?: string;
};

export type CartSummary = {
  itemCount: number;
  totalPrice?: number;
  lines: CartSummaryLine[];
  source: "api" | "guest" | "empty";
};

export function productToCard(product: Product): AssistantProductCard {
  const id = product._id || product.id;
  return {
    id,
    title: product.title,
    imageCover: product.imageCover,
    price: product.price,
    priceAfterDiscount: product.priceAfterDiscount,
    ratingsAverage: product.ratingsAverage,
    ratingsQuantity: product.ratingsQuantity,
    categoryName: product.category?.name,
    brandName: product.brand?.name,
  };
}

export function unitPrice(product: Pick<Product, "price" | "priceAfterDiscount">) {
  if (
    typeof product.priceAfterDiscount === "number" &&
    product.priceAfterDiscount < product.price
  ) {
    return product.priceAfterDiscount;
  }
  return product.price;
}
