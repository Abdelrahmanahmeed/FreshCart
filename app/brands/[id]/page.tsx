import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import ProductCard from "@/components/ProductCard";
import { getBrandById } from "@/Services/Brands/Getallbrands";
import { getBrandProducts } from "@/Services/Brands/GetBreandProdcuts";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaTags } from "react-icons/fa";

type BrandDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: BrandDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const brand = await getBrandById(id);

  if (!brand) return { title: "Brand not found" };

  return {
    title: `${brand.name} Products`,
    description: `Shop ${brand.name} products on FreshCart with fast delivery.`,
    alternates: { canonical: `/brands/${id}` },
    openGraph: {
      title: `${brand.name} | FreshCart`,
      description: `Explore products from ${brand.name}`,
      images: brand.image ? [{ url: brand.image, alt: brand.name }] : undefined,
    },
  };
}

export default async function BrandDetailsPage({
  params,
}: BrandDetailsPageProps) {
  const { id } = await params;
  const [brand, products] = await Promise.all([
    getBrandById(id),
    getBrandProducts(id),
  ]);

  if (!brand) {
    notFound();
  }

  return (
    <>
      <PageHeader
        title={brand.name}
        description="Explore products from this brand"
        breadcrumbSteps={[
          { name: "Brands", href: "/brands" },
          { name: brand.name },
        ]}
        icon={<FaTags className="text-3xl" />}
        gradient="bg-linear-to-br from-violet-600 via-violet-500 to-purple-400"
      />

      <section className="bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex flex-col items-center rounded-3xl border border-gray-100 bg-white p-8 shadow-sm sm:flex-row sm:gap-6">
            <div className="mb-4 size-32 overflow-hidden rounded-2xl bg-gray-50 p-4 sm:mb-0">
              <img
                src={brand.image}
                alt={brand.name}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-bold text-gray-900">{brand.name}</h2>
              <p className="mt-2 text-sm text-gray-500">
                {products.length} product
                {products.length === 1 ? "" : "s"} available
              </p>
              <Link
                href="/brands"
                className="mt-4 inline-block text-sm font-medium text-violet-600 hover:underline"
              >
                ← Back to Brands
              </Link>
            </div>
          </div>

          {products.length === 0 ? (
            <EmptyState
              title="No products for this brand"
              description={`We couldn't find products under "${brand.name}" right now.`}
              actionHref="/products"
              actionLabel="Browse All Products"
              secondaryHref="/brands"
              secondaryLabel="Other Brands"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {products.map((product) => (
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
                  brandName={product.brand?.name || brand.name}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
