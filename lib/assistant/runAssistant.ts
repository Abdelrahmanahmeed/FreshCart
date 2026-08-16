import type { Product } from "@/Services/Prodcuts/GetAllProducts";
import { buildReply } from "./buildReply";
import { filterAndRank } from "./filterProducts";
import { maybePolishReply } from "./openai";
import { parseIntent } from "./parseIntent";
import type {
  AssistantContext,
  AssistantGuestCartItem,
  AssistantHistoryItem,
  AssistantResponse,
  CartSummary,
} from "./types";

export type RunAssistantInput = {
  message: string;
  history?: AssistantHistoryItem[];
  context?: AssistantContext;
  guestCart?: AssistantGuestCartItem[];
  products: Product[];
  contextProduct?: Product | null;
  cart?: CartSummary;
};

export function buildCartSummaryFromGuest(
  guestCart: AssistantGuestCartItem[] | undefined
): CartSummary {
  if (!guestCart?.length) {
    return { itemCount: 0, lines: [], source: "empty" };
  }

  const lines = guestCart.map((item) => ({
    title: item.title || "Product",
    count: item.count,
    price: item.price,
    productId: item.productId,
  }));

  const itemCount = guestCart.reduce((sum, item) => sum + item.count, 0);
  const totalPrice = guestCart.every((item) => typeof item.price === "number")
    ? guestCart.reduce((sum, item) => sum + (item.price || 0) * item.count, 0)
    : undefined;

  return {
    itemCount,
    totalPrice,
    lines,
    source: "guest",
  };
}

export async function runAssistant(
  input: RunAssistantInput
): Promise<AssistantResponse> {
  const message = input.message.trim();
  if (!message) {
    return {
      reply: "Tell me what you’re looking for — price, category, brand, or a product name.",
      suggestions: [
        "Find a product",
        "Recommend a product",
        "Help me choose",
        "View my cart",
      ],
    };
  }

  let intent = parseIntent(message);

  // Map quick chips / short prompts
  const lower = message.toLowerCase();
  if (lower === "find a product") {
    intent = parseIntent("show popular products");
    intent.kind = "recommend";
  } else if (lower === "recommend a product") {
    intent = parseIntent("recommend best rated products");
    intent.kind = "recommend";
  } else if (lower === "help me choose") {
    intent.kind = "help";
  } else if (lower === "view my cart") {
    intent.kind = "cart";
  }

  // If on product page and user asks generically, prefer context
  if (
    input.context?.productId &&
    input.contextProduct &&
    (intent.kind === "recommend" ||
      /\b(similar|alternative|this product|about this)\b/i.test(message))
  ) {
    intent = { ...intent, kind: "product_context" };
  }

  // Ensure recommend has something to show even with empty filters
  if (intent.kind === "recommend" && intent.filters.keywords.length === 0) {
    const top = filterAndRank(input.products, {
      ...intent,
      filters: { ...intent.filters, limit: 4 },
    });
    if (top.length === 0) {
      // fall through to buildReply empty handling
    }
  }

  const base = buildReply({
    intent,
    products: input.products,
    cart: input.cart,
    contextProduct: input.contextProduct,
  });

  // Never let polish delay the chat — race with a hard cap
  return Promise.race([
    maybePolishReply(base, message),
    new Promise<AssistantResponse>((resolve) => {
      setTimeout(() => resolve(base), 2800);
    }),
  ]);
}
