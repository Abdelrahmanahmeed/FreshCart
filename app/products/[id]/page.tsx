import ProductCard from "@/components/ProductCard";
import ProductGallery from "@/components/ProductGallery";
import ProductPurchase from "@/components/ProductPurchase";
import ProductShareButton from "@/components/ProductShareButton";
import ProductTabs from "@/components/ProductTabs";
import ProductWishlistButton from "@/components/ProductWishlistButton";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";
import { absoluteUrl } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type ProductDetails = {
  id: string;
  _id?: string;
  title: string;
  description: string;
  imageCover: string;
  images: string[];
  price: number;
  priceAfterDiscount?: number;
  quantity: number;
  sold: number;
  ratingsAverage: number;
  ratingsQuantity: number;
  category: {
    _id?: string;
    name: string;
  };
  subcategory?: {
    name: string;
  }[];
  brand: {
    name: string;
  };
};

type RelatedProduct = {
  _id: string;
  id?: string;
  title: string;
  imageCover: string;
  price: number;
  priceAfterDiscount?: number;
  ratingsAverage: number;
  ratingsQuantity: number;
  category: { name: string };
  brand?: { name: string };
};

async function getProduct(id: string) {
  const response = await fetch(
    `https://ecommerce.routemisr.com/api/v1/products/${id}`,
    { next: { revalidate: 600 } }
  );

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return data.data as ProductDetails;
}

async function getRelatedProducts(categoryId: string | undefined, productId: string) {
  if (!categoryId) return [];

  try {
    const response = await fetch(
      `https://ecommerce.routemisr.com/api/v1/products?category=${categoryId}&limit=8`,
      { next: { revalidate: 3600 } }
    );
    if (!response.ok) return [];
    const data = await response.json();
    const items = (data.data as RelatedProduct[]) ?? [];
    return items
      .filter((item) => (item._id || item.id) !== productId)
      .slice(0, 8);
  } catch {
    return [];
  }
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, index) => {
        const filled = index + 1 <= Math.round(rating);

        return (
          <svg
            key={index}
            className={`size-4 ${filled ? "text-amber-400" : "text-gray-300"}`}
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      })}
    </div>
  );
}

type ProductDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: ProductDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return { title: "Product not found" };
  }

  const description =
    product.description?.slice(0, 160) || `Buy ${product.title} on FreshCart`;

  return {
    title: product.title,
    description,
    alternates: {
      canonical: `/products/${id}`,
    },
    openGraph: {
      title: product.title,
      description,
      url: absoluteUrl(`/products/${id}`),
      type: "website",
      images: product.imageCover
        ? [{ url: product.imageCover, alt: product.title }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: product.title,
      description,
      images: product.imageCover ? [product.imageCover] : undefined,
    },
  };
}

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { id } = await params;
  const product = await getProduct(id);
  const relatedProducts = product
    ? await getRelatedProducts(product.category._id, id)
    : [];

  if (!product) {
    notFound();
  }

  const hasDiscount =
    typeof product.priceAfterDiscount === "number" &&
    product.priceAfterDiscount < product.price;

  const unitPrice = hasDiscount ? product.priceAfterDiscount! : product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - product.priceAfterDiscount!) / product.price) * 100
      )
    : 0;

  const gallery = [product.imageCover, ...(product.images ?? [])].filter(
    (img, index, arr) => arr.indexOf(img) === index
  );

  const inStock = product.quantity > 0;
  const productId = product.id || product._id || id;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: gallery,
    sku: productId,
    brand: {
      "@type": "Brand",
      name: product.brand?.name,
    },
    category: product.category?.name,
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/products/${productId}`),
      priceCurrency: "EGP",
      price: unitPrice,
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
    ...(product.ratingsQuantity > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.ratingsAverage,
            reviewCount: product.ratingsQuantity,
          },
        }
      : {}),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="grid gap-8 lg:grid-cols-2">
        <ProductGallery title={product.title} images={gallery} />

        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-[#0aad0a]">
              {product.category.name}
            </span>
            <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-[#0aad0a]">
              {product.brand.name}
            </span>
          </div>

          <h1 className="mb-3 text-2xl font-bold text-gray-900 md:text-3xl">
            {product.title}
          </h1>

          <div className="mb-4 flex items-center gap-2">
            <Stars rating={product.ratingsAverage} />
            <span className="text-sm text-gray-500">
              ({product.ratingsQuantity} reviews)
            </span>
          </div>

          <div className="mb-3 flex flex-wrap items-center gap-3">
            <span className="text-3xl font-bold text-[#0aad0a]">
              {unitPrice} EGP
            </span>
            {hasDiscount && (
              <>
                <span className="text-lg text-red-400 line-through">
                  {product.price} EGP
                </span>
                <span className="rounded bg-red-50 px-2 py-1 text-sm font-semibold text-red-500">
                  Save {discountPercent}%
                </span>
              </>
            )}
          </div>

          <div className="mb-4 flex items-center gap-2">
            <span
              className={`size-2.5 rounded-full ${
                inStock ? "bg-[#0aad0a]" : "bg-red-500"
              }`}
            />
            <span
              className={`text-sm font-medium ${
                inStock ? "text-[#0aad0a]" : "text-red-500"
              }`}
            >
              {inStock ? "In stock" : "Out of stock"}
            </span>
          </div>

          <p className="mb-6 whitespace-pre-line text-sm leading-relaxed text-gray-600">
            {product.description}
          </p>

          <ProductPurchase
            productId={id}
            title={product.title}
            price={unitPrice}
            imageCover={product.imageCover}
            maxQuantity={product.quantity}
            inStock={inStock}
          />

          <div className="mb-6 flex items-center gap-4">
            <ProductWishlistButton productId={id} />
            <ProductShareButton title={product.title} />
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-gray-100 pt-5">
            <div className="text-center">
              <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-full bg-green-50 text-[#0aad0a]">
                <svg
                  className="size-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.038v-.591a2.25 2.25 0 0 0-.659-1.591L11.66 3.24A2.25 2.25 0 0 0 10.091 2.6H6.75"
                  />
                </svg>
              </div>
              <p className="text-xs font-semibold text-gray-800">
                Free Delivery
              </p>
              <p className="text-[11px] text-gray-500">
                Orders over {FREE_SHIPPING_THRESHOLD} EGP
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-full bg-green-50 text-[#0aad0a]">
                <svg
                  className="size-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"
                  />
                </svg>
              </div>
              <p className="text-xs font-semibold text-gray-800">
                30 Days Return
              </p>
              <p className="text-[11px] text-gray-500">Money back guarantee</p>
            </div>

            <div className="text-center">
              <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-full bg-green-50 text-[#0aad0a]">
                <svg
                  className="size-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 12 2.25c-2.663 0-5.178.774-7.28 2.11A11.96 11.96 0 0 0 3 12c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
                  />
                </svg>
              </div>
              <p className="text-xs font-semibold text-gray-800">
                Secure Payment
              </p>
              <p className="text-[11px] text-gray-500">100% protected</p>
            </div>
          </div>
        </div>
      </div>

      <ProductTabs
        productId={id}
        description={product.description}
        category={product.category.name}
        subcategory={product.subcategory?.[0]?.name}
        brand={product.brand.name}
        sold={product.sold}
        ratingsAverage={product.ratingsAverage}
        ratingsQuantity={product.ratingsQuantity}
      />

      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="h-6 w-1.5 rounded-full bg-[#0aad0a]" />
              <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
                You May Also Like
              </h2>
            </div>
            <Link
              href="/products"
              className="text-sm font-semibold text-[#0aad0a] transition hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {relatedProducts.map((item) => {
              const relatedId = item._id || item.id || "";
              return (
                <ProductCard
                  key={relatedId}
                  id={relatedId}
                  title={item.title}
                  imageCover={item.imageCover}
                  price={item.price}
                  priceAfterDiscount={item.priceAfterDiscount}
                  ratingsAverage={item.ratingsAverage}
                  ratingsQuantity={item.ratingsQuantity}
                  category={item.category}
                  brandName={item.brand?.name}
                />
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
