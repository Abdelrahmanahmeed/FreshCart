"use client";

import Link from "next/link";
import { FiX } from "react-icons/fi";

type ActiveFiltersProps = {
  brandId?: string;
  brandName?: string;
  searchQuery?: string;
};

export default function ActiveFilters({
  brandId,
  brandName,
  searchQuery,
}: ActiveFiltersProps) {
  if (!brandName && !searchQuery) return null;

  const productsWithBrand = brandId
    ? `/products?brand=${encodeURIComponent(brandId)}`
    : "/products";
  const productsWithSearch = searchQuery
    ? `/products?search=${encodeURIComponent(searchQuery)}`
    : "/products";

  return (
    <div className="mb-4 border-b border-gray-100 pb-4">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium text-gray-600">Active Filters</span>

        {brandName ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-sm font-semibold text-violet-700">
            {brandName}
            <Link
              href={productsWithSearch}
              className="rounded-full p-0.5 transition hover:bg-violet-200"
              aria-label={`Remove ${brandName} filter`}
            >
              <FiX className="size-3.5" />
            </Link>
          </span>
        ) : null}

        {searchQuery ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-[#0aad0a]">
            “{searchQuery}”
            <Link
              href={productsWithBrand}
              className="rounded-full p-0.5 transition hover:bg-emerald-200"
              aria-label={`Clear search ${searchQuery}`}
            >
              <FiX className="size-3.5" />
            </Link>
          </span>
        ) : null}

        <Link
          href="/products"
          className="text-sm font-medium text-gray-500 transition hover:text-[#0aad0a]"
        >
          Clear all
        </Link>
      </div>
    </div>
  );
}
