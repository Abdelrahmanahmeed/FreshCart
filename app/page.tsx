import Link from "next/link";
import type { Metadata } from "next";
import CategoryCard from "@/components/CategoryCard";
import Features from "@/components/Features";
import MainHero from "@/components/MainHero";
import Newsletter from "@/components/Newsletter";
import ProductCard from "@/components/ProductCard";
import PromoBanners from "@/components/PromoBanners";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Home",
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

type Category = {
  _id: string;
  name: string;
  image: string;
};

type Product = {
  id: string;
  _id?: string;
  title: string;
  imageCover: string;
  price: number;
  priceAfterDiscount?: number;
  ratingsAverage: number;
  ratingsQuantity: number;
  category: {
    name: string;
  };
  brand?: {
    name: string;
  };
};

async function getCategories() {
  try {
    const response = await fetch(
      "https://ecommerce.routemisr.com/api/v1/categories",
      { next: { revalidate: 3600 } }
    );
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data.data) ? (data.data as Category[]) : [];
  } catch {
    return [];
  }
}

async function getProducts() {
  try {
    const response = await fetch(
      "https://ecommerce.routemisr.com/api/v1/products?limit=20",
      { next: { revalidate: 1800 } }
    );
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data.data) ? (data.data as Product[]) : [];
  } catch {
    return [];
  }
}

export default async function Home() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return (
    <>
      <section className="mb-4 w-full">
        <MainHero />
      </section>

      <Features />

      <div className="mx-auto max-w-7xl px-4 pb-8">
        {/* Categories */}
        <section className="mb-12">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="h-7 w-1 rounded-full bg-[#0aad0a]" />
              <h2 className="text-2xl font-bold text-[#0aad0a]">
                Shop By Category
              </h2>
            </div>

            <Link
              href="/categories"
              className="text-sm font-medium text-[#0aad0a] transition hover:underline"
            >
              View All Categories →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {categories.map((category, index) => (
              <CategoryCard
                key={category._id}
                id={category._id}
                name={category.name}
                image={category.image}
                priority={index < 6}
              />
            ))}
          </div>
        </section>
      </div>

      <PromoBanners />

      <div className="mx-auto max-w-7xl px-4 pb-8">
        {/* Products */}
        <section>
          <div className="mb-6 flex items-center gap-3">
            <span className="h-7 w-1 rounded-full bg-[#0aad0a]" />
            <h2 className="text-2xl font-bold text-[#0aad0a]">
              Featured Products
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => (
              <ProductCard
                key={product.id || product._id}
                id={product.id || product._id || ""}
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
        </section>
      </div>

      <Newsletter />
    </>
  );
}
