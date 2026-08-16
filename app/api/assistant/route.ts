import { getUserCart } from "@/Services/Cart/GetUserCart";
import type { Product } from "@/Services/Prodcuts/GetAllProducts";
import { Api_url } from "@/Services/api";
import { authOptions } from "@/lib/auth";
import {
  buildCartSummaryFromGuest,
  runAssistant,
} from "@/lib/assistant/runAssistant";
import type {
  AssistantRequestBody,
  AssistantResponse,
  CartSummary,
} from "@/lib/assistant/types";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const CATALOG_TTL_MS = 10 * 60 * 1000;
const CATALOG_FETCH_MS = 6000;

let catalogCache: { products: Product[]; expiresAt: number } | null = null;
let catalogInflight: Promise<Product[]> | null = null;

function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  label: string
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${ms}ms`));
    }, ms);

    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

async function fetchCatalog(): Promise<Product[]> {
  const response = await fetch(`${Api_url}/products?limit=40`, {
    cache: "no-store",
    signal: AbortSignal.timeout(CATALOG_FETCH_MS),
  });
  if (!response.ok) return [];
  const data = await response.json();
  const products = Array.isArray(data.data) ? (data.data as Product[]) : [];
  return products.map((product) => ({
    ...product,
    id: product.id || product._id,
  }));
}

function refreshCatalogInBackground() {
  if (catalogInflight) return;

  catalogInflight = withTimeout(fetchCatalog(), CATALOG_FETCH_MS + 500, "catalog")
    .then((products) => {
      if (products.length > 0) {
        catalogCache = {
          products,
          expiresAt: Date.now() + CATALOG_TTL_MS,
        };
      }
      return products;
    })
    .catch(() => catalogCache?.products ?? [])
    .finally(() => {
      catalogInflight = null;
    });
}

async function loadCatalog(): Promise<Product[]> {
  const now = Date.now();

  // Fresh cache
  if (catalogCache && catalogCache.expiresAt > now && catalogCache.products.length) {
    return catalogCache.products;
  }

  // Stale-while-revalidate: answer immediately from last good catalog
  if (catalogCache?.products.length) {
    refreshCatalogInBackground();
    return catalogCache.products;
  }

  // Cold start — wait briefly, never hang forever
  if (catalogInflight) {
    try {
      return await withTimeout(catalogInflight, CATALOG_FETCH_MS + 1000, "catalog-inflight");
    } catch {
      return catalogCache?.products ?? [];
    }
  }

  catalogInflight = withTimeout(fetchCatalog(), CATALOG_FETCH_MS + 500, "catalog")
    .then((products) => {
      if (products.length > 0) {
        catalogCache = {
          products,
          expiresAt: Date.now() + CATALOG_TTL_MS,
        };
      }
      return products;
    })
    .catch(() => catalogCache?.products ?? [])
    .finally(() => {
      catalogInflight = null;
    });

  try {
    return await catalogInflight;
  } catch {
    return catalogCache?.products ?? [];
  }
}

async function loadProductById(id: string): Promise<Product | null> {
  const cached = catalogCache?.products.find(
    (product) => (product._id || product.id) === id
  );
  if (cached) return cached;

  try {
    const response = await withTimeout(
      fetch(`${Api_url}/products/${id}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      }),
      4500,
      "product"
    );
    if (!response.ok) return null;
    const data = await response.json();
    const product = data.data as Product | undefined;
    if (!product) return null;
    return { ...product, id: product.id || product._id };
  } catch {
    return null;
  }
}

async function loadApiCart(token: string): Promise<CartSummary> {
  try {
    const cart = await withTimeout(getUserCart(token), 5000, "cart");
    const lines = (cart.data?.products ?? []).map((item) => ({
      title: item.product?.title || "Product",
      count: item.count,
      price: item.price,
      productId: item.product?._id || item.product?.id,
    }));
    const itemCount =
      cart.numOfCartItems ||
      lines.reduce((sum, line) => sum + line.count, 0);

    if (itemCount === 0) {
      return { itemCount: 0, lines: [], source: "empty" };
    }

    return {
      itemCount,
      totalPrice: cart.data?.totalCartPrice,
      lines,
      source: "api",
    };
  } catch {
    return { itemCount: 0, lines: [], source: "empty" };
  }
}

function looksLikeCartQuestion(message: string) {
  return /\b(cart|basket|view my cart|what's in my cart|whats in my cart)\b/i.test(
    message
  );
}

function needsProductCatalog(message: string) {
  if (looksLikeCartQuestion(message)) return false;
  const lower = message.toLowerCase().trim();
  if (
    lower === "help me choose" ||
    /^(hi|hello|hey)\b/.test(lower) ||
    /\b(help|how (do|can) i)\b/.test(lower)
  ) {
    return false;
  }
  return true;
}

/** Warm catalog so the first chat message is faster. */
export async function GET() {
  const products = await loadCatalog();
  return NextResponse.json({
    ok: true,
    cached: products.length,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AssistantRequestBody;
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message) {
      return NextResponse.json(
        {
          reply: "Please type a message so I can help.",
          suggestions: [
            "Find a product",
            "Recommend a product",
            "Help me choose",
            "View my cart",
          ],
        } satisfies AssistantResponse,
        { status: 400 }
      );
    }

    if (message.length > 1000) {
      return NextResponse.json(
        { reply: "That message is a bit long — try a shorter question." },
        { status: 400 }
      );
    }

    const needsCart = looksLikeCartQuestion(message);
    const wantCatalog = needsProductCatalog(message);
    const session = needsCart ? await getServerSession(authOptions) : null;
    const token = session?.accessToken;

    // Non-catalog chats (help/cart) must not wait on Route Misr
    if (!wantCatalog && !catalogCache?.products.length) {
      refreshCatalogInBackground();
    }

    const [products, contextProduct, cart] = await Promise.all([
      wantCatalog
        ? loadCatalog()
        : Promise.resolve(catalogCache?.products ?? []),
      body.context?.productId
        ? loadProductById(body.context.productId)
        : Promise.resolve(null),
      needsCart
        ? token
          ? loadApiCart(token)
          : Promise.resolve(buildCartSummaryFromGuest(body.guestCart))
        : Promise.resolve({
            itemCount: 0,
            lines: [],
            source: "empty" as const,
          }),
    ]);

    if (wantCatalog && products.length === 0) {
      return NextResponse.json({
        reply:
          "I couldn’t load the product catalog right now (the shop API is slow). Try “Help me choose” or “View my cart”, or ask again in a moment.",
        suggestions: ["Help me choose", "View my cart", "Try again"],
      } satisfies AssistantResponse);
    }

    const result = await runAssistant({
      message,
      history: body.history,
      context: body.context,
      guestCart: body.guestCart,
      products,
      contextProduct,
      cart,
    });

    return NextResponse.json(result satisfies AssistantResponse);
  } catch (error) {
    console.error("Assistant API error:", error);
    return NextResponse.json(
      {
        reply:
          "Something went wrong while processing your request. Please try again.",
        suggestions: [
          "Find a product",
          "Recommend a product",
          "View my cart",
        ],
      } satisfies AssistantResponse,
      { status: 500 }
    );
  }
}
