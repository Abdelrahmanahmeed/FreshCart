import type { AssistantFilters, AssistantIntentKind, ParsedIntent } from "./types";

const CATEGORY_WORDS = [
  "electronics",
  "music",
  "men's fashion",
  "men fashion",
  "women's fashion",
  "women fashion",
  "super market",
  "supermarket",
  "baby",
  "home",
  "books",
  "mobiles",
  "mobile",
  "laptops",
  "laptop",
  "cameras",
  "camera",
  "fashion",
  "grocery",
  "groceries",
];

const BRAND_WORDS = [
  "sony",
  "samsung",
  "apple",
  "canon",
  "dell",
  "hp",
  "lenovo",
  "adidas",
  "nike",
  "puma",
  "toshiba",
  "nokia",
  "xiaomi",
  "huawei",
];

const GAMING_WORDS = [
  "gaming",
  "game",
  "gamer",
  "ps5",
  "playstation",
  "xbox",
  "nintendo",
  "controller",
  "console",
  "dualsense",
  "gpu",
];

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "me",
  "my",
  "i",
  "to",
  "for",
  "of",
  "and",
  "or",
  "in",
  "on",
  "with",
  "under",
  "above",
  "below",
  "over",
  "find",
  "show",
  "get",
  "want",
  "need",
  "looking",
  "please",
  "some",
  "any",
  "products",
  "product",
  "items",
  "item",
  "recommend",
  "recommendation",
  "recommendations",
  "suggest",
  "suggestion",
  "help",
  "choose",
  "compare",
  "vs",
  "versus",
  "best",
  "good",
  "great",
  "something",
  "about",
  "this",
  "that",
  "what",
  "whats",
  "what's",
  "is",
  "are",
  "can",
  "you",
  "your",
  "view",
  "see",
  "tell",
  "give",
]);

function detectKind(message: string): AssistantIntentKind {
  const text = message.toLowerCase();

  if (
    /^(hi|hello|hey|salam|مرحبا|اهلا)\b/.test(text.trim()) ||
    text.includes("who are you") ||
    text.includes("what can you do")
  ) {
    return "greeting";
  }

  if (
    /\b(cart|basket|my cart|what's in my cart|whats in my cart|view my cart)\b/.test(
      text
    )
  ) {
    return "cart";
  }

  if (
    /\b(this product|current product|about this|on this page)\b/.test(text) ||
    text.includes("similar to this")
  ) {
    return "product_context";
  }

  if (/\b(compare|vs\.?|versus)\b/.test(text)) {
    return "compare";
  }

  if (
    /\b(recommend|suggestion|suggest|help me choose|best|popular|top rated)\b/.test(
      text
    )
  ) {
    return "recommend";
  }

  if (/\b(help|how (do|can)|what should)\b/.test(text) && text.length < 40) {
    return "help";
  }

  return "search";
}

function extractPriceFilters(text: string): Pick<AssistantFilters, "maxPrice" | "minPrice"> {
  const under =
    text.match(
      /(?:under|below|less than|cheaper than|max(?:imum)?|up to)\s*(?:egp|le|£|\$)?\s*(\d+(?:[.,]\d+)?)/i
    ) || text.match(/(\d+(?:[.,]\d+)?)\s*(?:egp|le)?\s*(?:or less|max)/i);

  const over = text.match(
    /(?:over|above|more than|at least|min(?:imum)?|from)\s*(?:egp|le|£|\$)?\s*(\d+(?:[.,]\d+)?)/i
  );

  const between = text.match(
    /between\s*(?:egp|le|£|\$)?\s*(\d+(?:[.,]\d+)?)\s*(?:and|-|to)\s*(?:egp|le|£|\$)?\s*(\d+(?:[.,]\d+)?)/i
  );

  if (between) {
    const a = Number(between[1].replace(",", ""));
    const b = Number(between[2].replace(",", ""));
    return { minPrice: Math.min(a, b), maxPrice: Math.max(a, b) };
  }

  return {
    maxPrice: under ? Number(under[1].replace(",", "")) : undefined,
    minPrice: over ? Number(over[1].replace(",", "")) : undefined,
  };
}

function extractMinRating(text: string): number | undefined {
  const match =
    text.match(
      /(?:rating|rated|stars?)\s*(?:above|over|at least|>=|>)\s*(\d(?:\.\d)?)/i
    ) ||
    text.match(/(\d(?:\.\d)?)\s*\+?\s*stars?/i) ||
    text.match(/high(?:ly)?\s*rated/i);

  if (!match) return undefined;
  if (typeof match[1] === "string") return Number(match[1]);
  return 4;
}

function extractCompareTerms(message: string): string[] {
  const text = message.trim();
  const vs = text.match(/compare\s+(.+?)\s+(?:and|vs\.?|versus)\s+(.+)/i);
  if (vs) {
    return [vs[1].trim(), vs[2].trim()].filter(Boolean);
  }
  const parts = text
    .replace(/^compare\s+/i, "")
    .split(/\s+(?:and|vs\.?|versus)\s+/i)
    .map((part) => part.trim())
    .filter((part) => part.length > 1);
  return parts.slice(0, 2);
}

function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s+-]/gu, " ")
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word) && !/^\d+$/.test(word));
}

export function parseIntent(message: string): ParsedIntent {
  const raw = message.trim();
  const lower = raw.toLowerCase();
  const kind = detectKind(lower);
  const { maxPrice, minPrice } = extractPriceFilters(lower);
  const minRating = extractMinRating(lower);

  const categoryKeywords = CATEGORY_WORDS.filter((word) => lower.includes(word));
  const brandKeywords = BRAND_WORDS.filter((word) => lower.includes(word));
  const gaming = GAMING_WORDS.some((word) => lower.includes(word));

  const keywords = extractKeywords(lower).filter(
    (word) =>
      !CATEGORY_WORDS.includes(word) &&
      !BRAND_WORDS.includes(word) &&
      !GAMING_WORDS.includes(word)
  );

  if (gaming) {
    keywords.push("gaming", "controller", "playstation", "console");
  }

  const compareTerms = kind === "compare" ? extractCompareTerms(raw) : [];

  const filters: AssistantFilters = {
    maxPrice,
    minPrice,
    minRating,
    categoryKeywords,
    brandKeywords,
    keywords: Array.from(new Set(keywords)),
    gaming,
    limit: kind === "compare" ? 2 : kind === "recommend" ? 4 : 6,
  };

  return { kind, filters, compareTerms, raw };
}
