"use client";

import ProductCard from "@/components/ProductCard";
import type { Brand } from "@/Services/Brands/Getallbrands";
import type { Product } from "@/Services/Prodcuts/GetAllProducts";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  FiGrid,
  FiList,
  FiSearch,
  FiSliders,
  FiX,
} from "react-icons/fi";

type CategoryOption = {
  _id: string;
  name: string;
};

type SearchPageClientProps = {
  products: Product[];
  categories: CategoryOption[];
  brands: Brand[];
};

type SortOption = "relevance" | "price-asc" | "price-desc" | "rating";
type ViewMode = "grid" | "list";

const PRICE_PRESETS = [
  { label: "Under 500", max: 500 },
  { label: "Under 1K", max: 1000 },
  { label: "Under 5K", max: 5000 },
  { label: "Under 10K", max: 10000 },
] as const;

function unitPrice(product: Product) {
  if (
    typeof product.priceAfterDiscount === "number" &&
    product.priceAfterDiscount < product.price
  ) {
    return product.priceAfterDiscount;
  }
  return product.price;
}

function matchesKeyword(product: Product, keyword: string) {
  const q = keyword.toLowerCase();
  const haystack = [
    product.title,
    product.description,
    product.brand?.name,
    product.category?.name,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

export default function SearchPageClient({
  products,
  categories,
  brands,
}: SearchPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(
    () => searchParams.get("q")?.trim() ?? ""
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<SortOption>("relevance");
  const [view, setView] = useState<ViewMode>("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get("q")?.trim() ?? "");
  }, [searchParams]);

  useEffect(() => {
    function onLiveSearch(event: Event) {
      const detail = (event as CustomEvent<string>).detail;
      setQuery(typeof detail === "string" ? detail.trim() : "");
    }
    window.addEventListener("live-search", onLiveSearch);
    return () => window.removeEventListener("live-search", onLiveSearch);
  }, []);

  const filtered = useMemo(() => {
    let list = [...products];

    if (query) {
      list = list.filter((product) => matchesKeyword(product, query));
    }

    if (selectedCategories.length > 0) {
      list = list.filter((product) =>
        selectedCategories.includes(product.category?._id)
      );
    }

    if (selectedBrands.length > 0) {
      list = list.filter((product) =>
        selectedBrands.includes(product.brand?._id)
      );
    }

    const min = Number(minPrice);
    const max = Number(maxPrice);
    if (!Number.isNaN(min) && minPrice.trim() !== "") {
      list = list.filter((product) => unitPrice(product) >= min);
    }
    if (!Number.isNaN(max) && maxPrice.trim() !== "") {
      list = list.filter((product) => unitPrice(product) <= max);
    }

    switch (sort) {
      case "price-asc":
        list.sort((a, b) => unitPrice(a) - unitPrice(b));
        break;
      case "price-desc":
        list.sort((a, b) => unitPrice(b) - unitPrice(a));
        break;
      case "rating":
        list.sort((a, b) => b.ratingsAverage - a.ratingsAverage);
        break;
      default:
        break;
    }

    return list;
  }, [
    products,
    query,
    selectedCategories,
    selectedBrands,
    minPrice,
    maxPrice,
    sort,
  ]);

  const hasActiveFilters =
    Boolean(query) ||
    selectedCategories.length > 0 ||
    selectedBrands.length > 0 ||
    minPrice !== "" ||
    maxPrice !== "";

  function toggleCategory(id: string) {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleBrand(id: string) {
    setSelectedBrands((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function applyPricePreset(max: number) {
    setMinPrice("");
    setMaxPrice(String(max));
  }

  function clearFilters() {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setMinPrice("");
    setMaxPrice("");
    setQuery("");
    router.replace("/search");
    window.dispatchEvent(new CustomEvent("live-search", { detail: "" }));
  }

  function clearQueryChip() {
    setQuery("");
    router.replace("/search");
    window.dispatchEvent(new CustomEvent("live-search", { detail: "" }));
  }

  const filtersPanel = (
    <aside className="space-y-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
      <div>
        <h2 className="mb-3 text-sm font-bold tracking-wide text-gray-900 uppercase">
          Categories
        </h2>
        <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
          {categories.map((category) => (
            <label
              key={category._id}
              className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-700"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(category._id)}
                onChange={() => toggleCategory(category._id)}
                className="size-4 rounded border-gray-300 text-[#0aad0a] accent-[#0aad0a]"
              />
              <span className="truncate">{category.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="border-t border-gray-100 pt-5">
        <h2 className="mb-3 text-sm font-bold tracking-wide text-gray-900 uppercase">
          Price Range
        </h2>
        <div className="mb-3 grid grid-cols-2 gap-2">
          <input
            type="number"
            inputMode="numeric"
            placeholder="Min (EGP)"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#0aad0a]"
          />
          <input
            type="number"
            inputMode="numeric"
            placeholder="Max (EGP)"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#0aad0a]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {PRICE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPricePreset(preset.max)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                maxPrice === String(preset.max) && minPrice === ""
                  ? "border-[#0aad0a] bg-emerald-50 text-[#0aad0a]"
                  : "border-gray-200 text-gray-600 hover:border-[#0aad0a] hover:text-[#0aad0a]"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-gray-100 pt-5">
        <h2 className="mb-3 text-sm font-bold tracking-wide text-gray-900 uppercase">
          Brands
        </h2>
        <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
          {brands.map((brand) => (
            <label
              key={brand._id}
              className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-700"
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand._id)}
                onChange={() => toggleBrand(brand._id)}
                className="size-4 rounded border-gray-300 text-[#0aad0a] accent-[#0aad0a]"
              />
              <span className="truncate">{brand.name}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );

  return (
    <section className="bg-[#fafafa] py-6 sm:py-8">
      <div className="mx-auto grid max-w-7xl gap-5 px-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="hidden lg:block">{filtersPanel}</div>

        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-3 py-2.5 shadow-sm sm:px-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 lg:hidden"
              >
                <FiSliders className="size-4" />
                Filters
              </button>

              <div className="flex overflow-hidden rounded-lg border border-gray-200">
                <button
                  type="button"
                  aria-label="Grid view"
                  onClick={() => setView("grid")}
                  className={`flex size-9 items-center justify-center transition ${
                    view === "grid"
                      ? "bg-[#0aad0a] text-white"
                      : "bg-white text-gray-500 hover:text-[#0aad0a]"
                  }`}
                >
                  <FiGrid className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  onClick={() => setView("list")}
                  className={`flex size-9 items-center justify-center transition ${
                    view === "list"
                      ? "bg-[#0aad0a] text-white"
                      : "bg-white text-gray-500 hover:text-[#0aad0a]"
                  }`}
                >
                  <FiList className="size-4" />
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-600">
              <span className="hidden sm:inline">Sort by:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-800 outline-none focus:border-[#0aad0a]"
              >
                <option value="relevance">Relevance</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </label>
          </div>

          {hasActiveFilters ? (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-gray-500">Active:</span>
              {query ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-[#0aad0a]">
                  “{query}”
                  <button
                    type="button"
                    onClick={clearQueryChip}
                    className="rounded-full p-0.5 hover:bg-emerald-100"
                    aria-label="Clear search"
                  >
                    <FiX className="size-3.5" />
                  </button>
                </span>
              ) : null}
              {selectedCategories.map((id) => {
                const name =
                  categories.find((category) => category._id === id)?.name ||
                  id;
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-sm font-semibold text-violet-700"
                  >
                    {name}
                    <button
                      type="button"
                      onClick={() => toggleCategory(id)}
                      className="rounded-full p-0.5 hover:bg-violet-100"
                      aria-label={`Remove ${name}`}
                    >
                      <FiX className="size-3.5" />
                    </button>
                  </span>
                );
              })}
              {selectedBrands.map((id) => {
                const name = brands.find((brand) => brand._id === id)?.name || id;
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-sky-700"
                  >
                    {name}
                    <button
                      type="button"
                      onClick={() => toggleBrand(id)}
                      className="rounded-full p-0.5 hover:bg-sky-100"
                      aria-label={`Remove ${name}`}
                    >
                      <FiX className="size-3.5" />
                    </button>
                  </span>
                );
              })}
              {(minPrice || maxPrice) && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
                  {minPrice || "0"} – {maxPrice || "∞"} EGP
                  <button
                    type="button"
                    onClick={() => {
                      setMinPrice("");
                      setMaxPrice("");
                    }}
                    className="rounded-full p-0.5 hover:bg-amber-100"
                    aria-label="Clear price"
                  >
                    <FiX className="size-3.5" />
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm font-medium text-gray-500 transition hover:text-[#0aad0a]"
              >
                Clear all
              </button>
            </div>
          ) : null}

          <p className="mb-4 text-sm text-gray-500">
            {filtered.length} result{filtered.length === 1 ? "" : "s"}
            {query ? (
              <>
                {" "}
                for <span className="font-semibold text-gray-800">“{query}”</span>
              </>
            ) : null}
          </p>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm">
              <div className="mb-5 flex size-24 items-center justify-center rounded-full bg-gray-100">
                <FiSearch className="size-10 text-gray-400" />
              </div>
              <h2 className="mb-2 text-2xl font-bold text-gray-900">
                No Products Found
              </h2>
              <p className="mb-6 max-w-md text-sm text-gray-500">
                Try adjusting your search or filters to find what you&apos;re
                looking for.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg bg-[#0aad0a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#099409]"
              >
                Clear Filters
              </button>
              <Link
                href="/products"
                className="mt-3 text-sm font-medium text-gray-500 hover:text-[#0aad0a]"
              >
                Browse all products
              </Link>
            </div>
          ) : view === "grid" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id || product._id}
                  id={product.id || product._id}
                  title={product.title}
                  imageCover={product.imageCover}
                  price={product.price}
                  priceAfterDiscount={product.priceAfterDiscount}
                  ratingsAverage={product.ratingsAverage}
                  ratingsQuantity={product.ratingsQuantity}
                  category={product.category}
                  brandName={product.brand?.name}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((product) => {
                const id = product.id || product._id;
                const price = unitPrice(product);
                return (
                  <Link
                    key={id}
                    href={`/products/${id}`}
                    className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
                  >
                    <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-gray-50 sm:size-28">
                      <Image
                        src={product.imageCover}
                        alt={product.title}
                        fill
                        sizes="112px"
                        className="object-contain p-2"
                      />
                    </div>
                    <div className="min-w-0 flex-1 py-1">
                      <p className="mb-1 text-xs text-gray-400">
                        {product.category?.name}
                      </p>
                      <h3 className="mb-2 line-clamp-2 text-sm font-semibold text-gray-900 sm:text-base">
                        {product.title}
                      </h3>
                      <p className="text-base font-bold text-[#0aad0a]">
                        {price} EGP
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {filtersOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close filters"
            onClick={() => setFiltersOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[min(100%,320px)] overflow-y-auto bg-white p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Filters</h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close"
              >
                <FiX className="size-5" />
              </button>
            </div>
            {filtersPanel}
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="mt-4 w-full rounded-lg bg-[#0aad0a] py-3 text-sm font-semibold text-white"
            >
              Show results
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
