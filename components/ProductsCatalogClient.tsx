"use client";

import ActiveFilters from "@/components/ActiveFilters";
import EmptyState from "@/components/EmptyState";
import ProductCard from "@/components/ProductCard";
import type { Brand } from "@/Services/Brands/Getallbrands";
import type { Product } from "@/Services/Prodcuts/GetAllProducts";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FiSliders, FiX } from "react-icons/fi";

type CategoryOption = {
  _id: string;
  name: string;
};

type ProductsCatalogClientProps = {
  products: Product[];
  categories: CategoryOption[];
  brands: Brand[];
  brandId?: string;
  brandName?: string;
};

type SortOption = "relevance" | "price-asc" | "price-desc" | "rating";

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

export default function ProductsCatalogClient({
  products,
  categories,
  brands,
  brandId,
  brandName,
}: ProductsCatalogClientProps) {
  const searchParams = useSearchParams();
  const [liveSearch, setLiveSearch] = useState(
    () => searchParams.get("search")?.trim() ?? ""
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() =>
    brandId ? [brandId] : []
  );
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<SortOption>("relevance");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setLiveSearch(searchParams.get("search")?.trim() ?? "");
  }, [searchParams]);

  useEffect(() => {
    if (brandId) {
      setSelectedBrands((prev) =>
        prev.includes(brandId) ? prev : [...prev, brandId]
      );
    }
  }, [brandId]);

  useEffect(() => {
    function onLiveSearch(event: Event) {
      const detail = (event as CustomEvent<string>).detail;
      setLiveSearch(typeof detail === "string" ? detail.trim() : "");
    }

    window.addEventListener("live-search", onLiveSearch);
    return () => window.removeEventListener("live-search", onLiveSearch);
  }, []);

  const filtered = useMemo(() => {
    let list = [...products];

    if (liveSearch) {
      list = list.filter((product) => matchesKeyword(product, liveSearch));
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
    if (!Number.isNaN(min) && minPrice !== "") {
      list = list.filter((product) => unitPrice(product) >= min);
    }
    if (!Number.isNaN(max) && maxPrice !== "") {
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
    liveSearch,
    selectedCategories,
    selectedBrands,
    minPrice,
    maxPrice,
    sort,
  ]);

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

  function clearFilters() {
    setSelectedCategories([]);
    setSelectedBrands(brandId ? [brandId] : []);
    setMinPrice("");
    setMaxPrice("");
    setSort("relevance");
  }

  const title = liveSearch
    ? `Results for "${liveSearch}"`
    : brandName
      ? `${brandName} Products`
      : "All Products";

  const filtersPanel = (
    <div className="space-y-6">
      <div>
        <p className="mb-3 text-sm font-bold text-gray-900">Categories</p>
        <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
          {categories.map((category) => (
            <label
              key={category._id}
              className="flex cursor-pointer items-center gap-2 text-sm text-gray-700"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(category._id)}
                onChange={() => toggleCategory(category._id)}
                className="size-4 rounded border-gray-300 text-[#0aad0a] focus:ring-[#0aad0a]"
              />
              <span className="truncate">{category.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm font-bold text-gray-900">Brands</p>
        <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
          {brands.slice(0, 24).map((brand) => (
            <label
              key={brand._id}
              className="flex cursor-pointer items-center gap-2 text-sm text-gray-700"
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand._id)}
                onChange={() => toggleBrand(brand._id)}
                className="size-4 rounded border-gray-300 text-[#0aad0a] focus:ring-[#0aad0a]"
              />
              <span className="truncate">{brand.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm font-bold text-gray-900">Price</p>
        <div className="mb-3 flex flex-wrap gap-2">
          {PRICE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setMinPrice("");
                setMaxPrice(String(preset.max));
              }}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                maxPrice === String(preset.max) && minPrice === ""
                  ? "border-[#0aad0a] bg-green-50 text-[#0aad0a]"
                  : "border-gray-200 text-gray-600 hover:border-green-200"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#0aad0a]"
          />
          <span className="text-gray-400">–</span>
          <input
            type="number"
            inputMode="numeric"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#0aad0a]"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={clearFilters}
        className="w-full rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
      >
        Clear filters
      </button>
    </div>
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <ActiveFilters
        brandId={brandId}
        brandName={brandName}
        searchQuery={liveSearch || undefined}
      />

      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="h-7 w-1 rounded-full bg-[#0aad0a]" />
          <h1 className="text-2xl font-bold text-[#0aad0a]">{title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 lg:hidden"
          >
            <FiSliders className="size-4" />
            Filters
          </button>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <span className="hidden sm:inline">Sort</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm font-medium text-gray-800 outline-none focus:border-[#0aad0a]"
            >
              <option value="relevance">Relevance</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
        </div>
      </div>

      <p className="mb-6 text-sm text-gray-500">
        Showing {filtered.length} product{filtered.length === 1 ? "" : "s"}
      </p>

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm lg:block">
          {filtersPanel}
        </aside>

        <div>
          {filtered.length === 0 ? (
            <EmptyState
              title="No products found"
              description={
                liveSearch
                  ? `No products matched "${liveSearch}". Try another search or clear filters.`
                  : brandName
                    ? `No products available for "${brandName}" with these filters.`
                    : "Try adjusting filters or browse all products."
              }
              actionHref="/products"
              actionLabel="Browse All Products"
              secondaryHref="/"
              secondaryLabel="Go Home"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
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
          )}
        </div>
      </div>

      {filtersOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            className="absolute inset-0 bg-black/40"
            onClick={() => setFiltersOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Filters</h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-50"
              >
                <FiX className="size-5" />
              </button>
            </div>
            {filtersPanel}
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="mt-4 w-full rounded-xl bg-[#0aad0a] py-3 text-sm font-semibold text-white"
            >
              Show {filtered.length} results
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
