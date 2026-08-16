import SearchPageClient from "@/components/Search/SearchPageClient";
import { getBrands } from "@/Services/Brands/Getallbrands";
import { getProducts } from "@/Services/Brands/GetBreandProdcuts";
import { Api_url } from "@/Services/api";
import type { Metadata } from "next";
import { Suspense } from "react";

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

type CategoryOption = {
  _id: string;
  name: string;
};

async function getCategories(): Promise<CategoryOption[]> {
  try {
    const response = await fetch(`${Api_url}/categories`, {
      next: { revalidate: 3600 },
    });
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data.data) ? data.data : [];
  } catch {
    return [];
  }
}

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const { q } = await searchParams;
  const query = q?.trim();

  if (query) {
    return {
      title: `Search: ${query}`,
      description: `Search results for "${query}" on FreshCart.`,
      robots: { index: false, follow: true },
    };
  }

  return {
    title: "Search",
    description: "Search products, brands and more on FreshCart.",
    alternates: { canonical: "/search" },
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  await searchParams;

  const [products, categories, brands] = await Promise.all([
    getProducts({}),
    getCategories(),
    getBrands(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <span className="size-9 animate-spin rounded-full border-4 border-emerald-100 border-t-[#0aad0a]" />
        </div>
      }
    >
      <SearchPageClient
        products={products}
        categories={categories}
        brands={brands}
      />
    </Suspense>
  );
}
