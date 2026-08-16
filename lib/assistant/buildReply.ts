import type { Product } from "@/Services/Prodcuts/GetAllProducts";
import { filterAndRank, findComparePair } from "./filterProducts";
import type {
  AssistantProductCard,
  AssistantResponse,
  CartSummary,
  ParsedIntent,
} from "./types";
import { productToCard, unitPrice } from "./types";

const DEFAULT_SUGGESTIONS = [
  "Find a product",
  "Recommend a product",
  "Help me choose",
  "View my cart",
];

function formatMoney(value: number) {
  return `${value.toLocaleString()} EGP`;
}

function cardsFrom(products: Product[]): AssistantProductCard[] {
  return products.map(productToCard);
}

export function buildReply(input: {
  intent: ParsedIntent;
  products: Product[];
  cart?: CartSummary;
  contextProduct?: Product | null;
}): AssistantResponse {
  const { intent, products, cart, contextProduct } = input;

  switch (intent.kind) {
    case "greeting":
      return {
        reply:
          "Hi! I'm your FreshCart shopping assistant. I can find products by price, category, brand, or rating, recommend items, compare options, and summarize your cart.",
        suggestions: DEFAULT_SUGGESTIONS,
      };

    case "help":
      return {
        reply:
          "Try asking things like:\n• “Show electronics under 2000 EGP”\n• “Recommend a gaming controller”\n• “Compare Sony and Samsung headphones”\n• “What’s in my cart?”\n• “Suggest similar products” while viewing a product page.",
        suggestions: DEFAULT_SUGGESTIONS,
      };

    case "cart": {
      if (!cart || cart.source === "empty" || cart.itemCount === 0) {
        return {
          reply:
            "Your cart looks empty right now. Browse products and add something you like — or ask me to recommend an item.",
          suggestions: [
            "Recommend a product",
            "Find a product",
            "Help me choose",
          ],
        };
      }

      const lines = cart.lines
        .slice(0, 8)
        .map((line) => {
          const priceBit =
            typeof line.price === "number"
              ? ` — ${formatMoney(line.price)} each`
              : "";
          return `• ${line.title} × ${line.count}${priceBit}`;
        })
        .join("\n");

      const totalBit =
        typeof cart.totalPrice === "number"
          ? `\n\nEstimated total: ${formatMoney(cart.totalPrice)}`
          : "";

      return {
        reply: `Here’s what’s in your cart (${cart.itemCount} item${
          cart.itemCount === 1 ? "" : "s"
        }):\n${lines}${totalBit}\n\nYou can open Cart anytime to update quantities or checkout.`,
        suggestions: [
          "Recommend a product",
          "Find products under 1000",
          "Help me choose",
        ],
      };
    }

    case "product_context": {
      if (!contextProduct) {
        return {
          reply:
            "Open a product details page and ask again — I’ll use that product as context for recommendations.",
          suggestions: ["Recommend a product", "Find a product"],
        };
      }

      const similar = filterAndRank(products, intent, {
        excludeId: contextProduct._id || contextProduct.id,
        boostTerms: [
          contextProduct.category?.name || "",
          contextProduct.brand?.name || "",
          ...contextProduct.title.split(/\s+/).slice(0, 3),
        ].filter(Boolean),
      });

      const price = unitPrice(contextProduct);
      return {
        reply: `You’re viewing “${contextProduct.title}” (${formatMoney(
          price
        )}, rated ${contextProduct.ratingsAverage}/5). Here are similar picks from FreshCart:`,
        products: cardsFrom(similar.slice(0, 4)),
        suggestions: [
          "Compare alternatives",
          "View my cart",
          "Cheaper options",
        ],
      };
    }

    case "compare": {
      const pair = findComparePair(products, intent.compareTerms);
      if (pair.length < 2) {
        return {
          reply:
            "I couldn’t find two clear products to compare. Try naming two items, brands, or keywords — for example “compare PS5 controller and Xbox controller”.",
          suggestions: ["Recommend gaming products", "Find a product"],
        };
      }

      const [a, b] = pair;
      const reply = [
        `Comparing “${a.title}” and “${b.title}”:`,
        `• ${a.title}: ${formatMoney(unitPrice(a))}, ${a.ratingsAverage}/5 (${a.ratingsQuantity} reviews), ${a.brand?.name || "—"}`,
        `• ${b.title}: ${formatMoney(unitPrice(b))}, ${b.ratingsAverage}/5 (${b.ratingsQuantity} reviews), ${b.brand?.name || "—"}`,
        "Open either card below for full details.",
      ].join("\n");

      return {
        reply,
        products: cardsFrom(pair),
        suggestions: ["Recommend a product", "Help me choose", "View my cart"],
      };
    }

    case "recommend": {
      const picks = filterAndRank(products, {
        ...intent,
        filters: {
          ...intent.filters,
          limit: Math.max(intent.filters.limit, 4),
        },
      });

      if (picks.length === 0) {
        return {
          reply:
            "I couldn’t find matching recommendations right now. Try a broader ask like “recommend electronics” or “best rated products”.",
          suggestions: [
            "Electronics under 3000",
            "Gaming products",
            "Help me choose",
          ],
        };
      }

      return {
        reply: `Here are ${picks.length} recommendations based on what’s popular and well-rated in FreshCart:`,
        products: cardsFrom(picks),
        suggestions: [
          "Find products under 1000",
          "View my cart",
          "Help me choose",
        ],
      };
    }

    case "search":
    default: {
      const picks = filterAndRank(products, intent);

      if (picks.length === 0) {
        return {
          reply:
            "No products matched that search. Try another keyword, category, brand, or price range.",
          suggestions: DEFAULT_SUGGESTIONS,
        };
      }

      const bits: string[] = [];
      if (intent.filters.maxPrice != null) {
        bits.push(`under ${formatMoney(intent.filters.maxPrice)}`);
      }
      if (intent.filters.minPrice != null) {
        bits.push(`from ${formatMoney(intent.filters.minPrice)}`);
      }
      if (intent.filters.minRating != null) {
        bits.push(`rated ${intent.filters.minRating}+`);
      }
      if (intent.filters.categoryKeywords.length) {
        bits.push(intent.filters.categoryKeywords.join(", "));
      }
      if (intent.filters.brandKeywords.length) {
        bits.push(intent.filters.brandKeywords.join(", "));
      }
      if (intent.filters.gaming) bits.push("gaming");

      const filterLabel = bits.length ? ` (${bits.join(" · ")})` : "";

      return {
        reply: `I found ${picks.length} product${
          picks.length === 1 ? "" : "s"
        }${filterLabel}. Tap a card to open details:`,
        products: cardsFrom(picks),
        suggestions: ["Recommend a product", "View my cart", "Help me choose"],
      };
    }
  }
}
