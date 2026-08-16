import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import BrandCard from "@/components/BrandCard";
import { getBrands } from "@/Services/Brands/Getallbrands";
import type { Metadata } from "next";
import { FaTags } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Brands",
  description: "Browse all brands available on FreshCart.",
  alternates: { canonical: "/brands" },
};

export default async function BrandsPage() {
  const brandsData = await getBrands();

  return (
    <>
      <PageHeader
        title="Top Brands"
        description="Shop from your favorite international brands"
        breadcrumbSteps={[{ name: "Brands" }]}
        icon={<FaTags className="text-3xl" />}
        gradient="bg-linear-to-br from-violet-600 via-violet-500 to-purple-400"
      />

      <section className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          {brandsData.length === 0 ? (
            <EmptyState
              title="No brands available"
              description="We couldn't load brands right now. Please try again in a moment."
              actionHref="/"
              actionLabel="Go Home"
              secondaryHref="/products"
              secondaryLabel="Browse Products"
            />
          ) : (
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {brandsData.map((brand) => (
                <BrandCard
                  key={brand._id}
                  id={brand._id}
                  name={brand.name}
                  image={brand.image}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
