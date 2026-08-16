import Link from "next/link";
import EmptyState from "@/components/EmptyState";
import ProductCard from "@/components/ProductCard";

type Subcategory = {
  _id: string;
  name: string;
  category: string;
};

type Category = {
  _id: string;
  name: string;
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

async function getSubcategory(id: string): Promise<Subcategory | null> {
  try {
    const response = await fetch(
      `https://ecommerce.routemisr.com/api/v1/subcategories/${id}`,
      { next: { revalidate: 60 } }
    );

    if (!response.ok) return null;

    const data = await response.json();
    return (data.data as Subcategory) ?? null;
  } catch {
    return null;
  }
}

async function getCategory(id: string): Promise<Category | null> {
  try {
    const response = await fetch(
      `https://ecommerce.routemisr.com/api/v1/categories/${id}`,
      { next: { revalidate: 60 } }
    );

    if (!response.ok) return null;

    const data = await response.json();
    return (data.data as Category) ?? null;
  } catch {
    return null;
  }
}

async function getProductsBySubcategory(id: string): Promise<Product[]> {
  try {
    const response = await fetch(
      `https://ecommerce.routemisr.com/api/v1/products?subcategory=${id}`,
      { next: { revalidate: 60 } }
    );

    if (!response.ok) return [];

    const data = await response.json();
    return Array.isArray(data.data) ? (data.data as Product[]) : [];
  } catch {
    return [];
  }
}

type SubcategoryProductsPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ category?: string }>;
};

export default async function SubcategoryProductsPage({
  params,
  searchParams,
}: SubcategoryProductsPageProps) {
  const { id } = await params;
  const { category: categoryIdFromQuery } = await searchParams;

  const subcategory = await getSubcategory(id);
  const categoryId = categoryIdFromQuery || subcategory?.category;
  const [category, products] = await Promise.all([
    categoryId ? getCategory(categoryId) : Promise.resolve(null),
    getProductsBySubcategory(id),
  ]);

  if (!subcategory) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-8">
        <EmptyState
          title="Subcategory not found"
          description="This subcategory doesn't exist or couldn't be loaded. Try browsing categories instead."
          actionHref="/categories"
          actionLabel="Back to Categories"
          secondaryHref="/products"
          secondaryLabel="Browse Products"
        />
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-4 text-sm text-gray-500">
        <Link href="/" className="hover:text-[#0aad0a]">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/categories" className="hover:text-[#0aad0a]">
          Categories
        </Link>
        {category && (
          <>
            <span className="mx-2">/</span>
            <Link
              href={`/categories/${category._id}`}
              className="hover:text-[#0aad0a]"
            >
              {category.name}
            </Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-gray-800">{subcategory.name}</span>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="h-7 w-1 rounded-full bg-[#0aad0a]" />
          <h1 className="text-2xl font-bold text-[#0aad0a]">
            {subcategory.name}
          </h1>
        </div>

        {category && (
          <Link
            href={`/categories/${category._id}`}
            className="text-sm font-medium text-[#0aad0a] hover:underline"
          >
            ← Back to {category.name}
          </Link>
        )}
      </div>

      <p className="mb-6 text-sm text-gray-600">
        {products.length} product{products.length === 1 ? "" : "s"} found
      </p>

      {products.length === 0 ? (
        <EmptyState
          title="No products here yet"
          description={`We couldn't find any products in "${subcategory.name}". Check another subcategory or browse all products.`}
          actionHref="/products"
          actionLabel="Browse All Products"
          secondaryHref={category ? `/categories/${category._id}` : "/categories"}
          secondaryLabel={
            category ? `Back to ${category.name}` : "Back to Categories"
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {products.map((product) => {
            const productId = product.id || product._id || "";
            if (!productId) return null;

            return (
            <ProductCard
              key={productId}
              id={productId}
              title={product.title}
              imageCover={product.imageCover}
              price={product.price}
              priceAfterDiscount={product.priceAfterDiscount}
              ratingsAverage={product.ratingsAverage}
              ratingsQuantity={product.ratingsQuantity}
              category={product.category}
              brandName={product.brand?.name}
            />
            );
          })}
        </div>
      )}
    </div>
  );
}
