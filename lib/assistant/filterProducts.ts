import type { Product } from "@/Services/Prodcuts/GetAllProducts";
import type { AssistantFilters, ParsedIntent } from "./types";
import { unitPrice } from "./types";

function includesAny(haystack: string, needles: string[]) {
  if (needles.length === 0) return true;
  return needles.some((needle) => haystack.includes(needle.toLowerCase()));
}

function scoreProduct(product: Product, filters: AssistantFilters, boostTerms: string[] = []) {
  const title = product.title?.toLowerCase() ?? "";
  const description = product.description?.toLowerCase() ?? "";
  const category = product.category?.name?.toLowerCase() ?? "";
  const brand = product.brand?.name?.toLowerCase() ?? "";
  const blob = `${title} ${description} ${category} ${brand}`;

  let score = 0;

  for (const term of filters.keywords) {
    if (title.includes(term)) score += 8;
    else if (blob.includes(term)) score += 3;
  }

  for (const term of boostTerms) {
    const t = term.toLowerCase();
    if (title.includes(t)) score += 12;
    else if (blob.includes(t)) score += 5;
  }

  for (const term of filters.categoryKeywords) {
    if (category.includes(term) || blob.includes(term)) score += 6;
  }

  for (const term of filters.brandKeywords) {
    if (brand.includes(term) || title.includes(term)) score += 6;
  }

  if (filters.gaming) {
    if (/game|gaming|ps5|playstation|xbox|controller|console|dual/i.test(blob)) {
      score += 10;
    }
  }

  score += (product.ratingsAverage || 0) * 1.5;
  score += Math.min(product.sold || 0, 200) / 50;

  return score;
}

export function applyFilters(products: Product[], filters: AssistantFilters): Product[] {
  return products.filter((product) => {
    const price = unitPrice(product);
    const category = product.category?.name?.toLowerCase() ?? "";
    const brand = product.brand?.name?.toLowerCase() ?? "";
    const blob = `${product.title} ${product.description} ${category} ${brand}`.toLowerCase();

    if (typeof filters.maxPrice === "number" && price > filters.maxPrice) return false;
    if (typeof filters.minPrice === "number" && price < filters.minPrice) return false;
    if (
      typeof filters.minRating === "number" &&
      (product.ratingsAverage || 0) < filters.minRating
    ) {
      return false;
    }

    if (
      filters.categoryKeywords.length > 0 &&
      !includesAny(category, filters.categoryKeywords) &&
      !includesAny(blob, filters.categoryKeywords)
    ) {
      return false;
    }

    if (
      filters.brandKeywords.length > 0 &&
      !includesAny(brand, filters.brandKeywords) &&
      !includesAny(blob, filters.brandKeywords)
    ) {
      return false;
    }

    if (filters.gaming) {
      const gamingHit = /game|gaming|ps5|playstation|xbox|controller|console|dual|gpu/i.test(
        blob
      );
      if (!gamingHit && filters.keywords.length === 0) return false;
    }

    if (filters.keywords.length > 0) {
      const hit = filters.keywords.some((term) => blob.includes(term));
      // Keep soft match: if other hard filters exist, allow through for ranking
      const hasHardFilter =
        typeof filters.maxPrice === "number" ||
        typeof filters.minPrice === "number" ||
        typeof filters.minRating === "number" ||
        filters.categoryKeywords.length > 0 ||
        filters.brandKeywords.length > 0 ||
        Boolean(filters.gaming);

      if (!hit && !hasHardFilter) return false;
    }

    return true;
  });
}

export function rankProducts(
  products: Product[],
  filters: AssistantFilters,
  boostTerms: string[] = []
): Product[] {
  return [...products]
    .map((product) => ({
      product,
      score: scoreProduct(product, filters, boostTerms),
    }))
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.product);
}

export function filterAndRank(
  products: Product[],
  intent: ParsedIntent,
  options?: { excludeId?: string; boostTerms?: string[] }
): Product[] {
  const excluded = options?.excludeId
    ? products.filter((p) => (p._id || p.id) !== options.excludeId)
    : products;

  let filtered = applyFilters(excluded, intent.filters);

  // Soften if too strict
  if (filtered.length === 0 && intent.filters.keywords.length > 0) {
    filtered = applyFilters(excluded, {
      ...intent.filters,
      categoryKeywords: [],
      brandKeywords: [],
      gaming: false,
    });
  }

  if (filtered.length === 0) {
    filtered = excluded;
  }

  const ranked = rankProducts(
    filtered,
    intent.filters,
    options?.boostTerms ?? intent.compareTerms
  );

  return ranked.slice(0, intent.filters.limit);
}

export function findComparePair(
  products: Product[],
  terms: string[]
): Product[] {
  const picks: Product[] = [];

  for (const term of terms.slice(0, 2)) {
    const q = term.toLowerCase();
    const match = products.find((product) => {
      const id = product._id || product.id;
      if (picks.some((p) => (p._id || p.id) === id)) return false;
      const blob = `${product.title} ${product.brand?.name} ${product.category?.name}`.toLowerCase();
      return blob.includes(q);
    });
    if (match) picks.push(match);
  }

  if (picks.length < 2) {
    const ranked = rankProducts(products, {
      categoryKeywords: [],
      brandKeywords: [],
      keywords: terms.flatMap((t) => t.toLowerCase().split(/\s+/)),
      limit: 4,
    });
    for (const product of ranked) {
      const id = product._id || product.id;
      if (picks.some((p) => (p._id || p.id) === id)) continue;
      picks.push(product);
      if (picks.length >= 2) break;
    }
  }

  return picks.slice(0, 2);
}
