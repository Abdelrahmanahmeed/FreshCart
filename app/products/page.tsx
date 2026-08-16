import ProductsCatalogClient from "@/components/ProductsCatalogClient";
import { getBrandById, getBrands } from "@/Services/Brands/Getallbrands";
import { getProducts } from "@/Services/Brands/GetBreandProdcuts";
import { Api_url } from "@/Services/api";
import type { Metadata } from "next";
import { Suspense } from "react";

type ProductsPageProps = {
  searchParams: Promise<{ brand?: string; search?: string }>;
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
}: ProductsPageProps): Promise<Metadata> {
  const { brand: brandId, search } = await searchParams;
  const brand = brandId ? await getBrandById(brandId) : null;
  const keyword = search?.trim();

  if (keyword) {
    return {
      title: `Search: ${keyword}`,
      description: `Products matching "${keyword}" on FreshCart.`,
      robots: { index: false, follow: true },
    };
  }

  if (brand) {
    return {
      title: `${brand.name} Products`,
      description: `Shop ${brand.name} products on FreshCart.`,
      alternates: { canonical: `/products?brand=${brandId}` },
    };
  }

  return {
    title: "All Products",
    description: "Browse all products available on FreshCart.",
    alternates: { canonical: "/products" },
  };
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const { brand: brandId } = await searchParams;

  const [products, brand, categories, brands] = await Promise.all([
    getProducts(brandId ? { brand: brandId } : {}),
    brandId ? getBrandById(brandId) : Promise.resolve(null),
    getCategories(),
    getBrands(),
  ]);

  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-7xl px-4 py-8">
          <div className="flex justify-center py-16">
            <span className="size-9 animate-spin rounded-full border-4 border-emerald-100 border-t-[#0aad0a]" />
          </div>
        </section>
      }
    >
      <ProductsCatalogClient
        products={products}
        categories={categories}
        brands={brands}
        brandId={brandId}
        brandName={brand?.name}
      />
    </Suspense>
  );
}
