import Link from "next/link";
import CategoryCard from "@/components/CategoryCard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Categories",
  description: "Shop by category on FreshCart.",
  alternates: { canonical: "/categories" },
};

type Category = {
  _id: string;
  name: string;
  image: string;
};

async function getCategories() {
  const response = await fetch(
    "https://ecommerce.routemisr.com/api/v1/categories",
    { next: { revalidate: 3600 } }
  );

  const data = await response.json();
  return data.data as Category[];
}

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="h-7 w-1 rounded-full bg-[#0aad0a]" />
          <h1 className="text-2xl font-bold text-[#0aad0a]">Shop By Category</h1>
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
  );
}
