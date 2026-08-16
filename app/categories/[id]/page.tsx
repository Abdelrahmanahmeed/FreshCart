import Link from "next/link";
import EmptyState from "@/components/EmptyState";
import type { Metadata } from "next";

type Category = {
  _id: string;
  name: string;
  image: string;
};

type Subcategory = {
  _id: string;
  name: string;
  category: string;
};

async function getCategory(id: string): Promise<Category | null> {
  try {
    const response = await fetch(
      `https://ecommerce.routemisr.com/api/v1/categories/${id}`,
      { next: { revalidate: 3600 } }
    );

    if (!response.ok) return null;

    const data = await response.json();
    return (data.data as Category) ?? null;
  } catch {
    return null;
  }
}

async function getAllSubcategories(): Promise<Subcategory[]> {
  try {
    // API returns max ~50 per page, so fetch both pages to get all 60
    const [page1Res, page2Res] = await Promise.all([
      fetch(
        "https://ecommerce.routemisr.com/api/v1/subcategories?limit=50&page=1",
        { next: { revalidate: 60 } }
      ),
      fetch(
        "https://ecommerce.routemisr.com/api/v1/subcategories?limit=50&page=2",
        { next: { revalidate: 60 } }
      ),
    ]);

    const page1 = page1Res.ok ? await page1Res.json() : { data: [] };
    const page2 = page2Res.ok ? await page2Res.json() : { data: [] };

    const all = [
      ...(Array.isArray(page1.data) ? page1.data : []),
      ...(Array.isArray(page2.data) ? page2.data : []),
    ] as Subcategory[];

    return all;
  } catch {
    return [];
  }
}

type CategoryDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: CategoryDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const category = await getCategory(id);

  if (!category) return { title: "Category not found" };

  return {
    title: category.name,
    description: `Browse ${category.name} subcategories and products on FreshCart.`,
    alternates: { canonical: `/categories/${id}` },
    openGraph: {
      title: `${category.name} | FreshCart`,
      description: `Shop ${category.name} on FreshCart`,
      images: category.image
        ? [{ url: category.image, alt: category.name }]
        : undefined,
    },
  };
}

export default async function CategoryDetailsPage({
  params,
}: CategoryDetailsPageProps) {
  const { id } = await params;
  const [category, subcategories] = await Promise.all([
    getCategory(id),
    getAllSubcategories(),
  ]);

  if (!category) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-8">
        <EmptyState
          title="Category not found"
          description="This category doesn't exist or couldn't be loaded right now."
          actionHref="/categories"
          actionLabel="Back to Categories"
          secondaryHref="/"
          secondaryLabel="Go Home"
        />
      </section>
    );
  }

  return (
    <div>
      {/* Green hero like demo */}
      <section className="bg-[#0aad0a] text-white">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <div className="mb-4 text-sm text-white/80">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link href="/categories" className="hover:text-white">
              Categories
            </Link>
            <span className="mx-2">/</span>
            <span className="text-white">{category.name}</span>
          </div>

          <div className="flex items-center gap-5">
            <div className="size-20 overflow-hidden rounded-xl border-2 border-white/30 bg-white sm:size-24">
              <img
                src={category.image}
                alt={category.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">{category.name}</h1>
              <p className="mt-2 text-sm text-white/90 sm:text-base">
                Choose a subcategory to browse products.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6">
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#0aad0a] hover:underline"
          >
            ← Back to Categories
          </Link>
        </div>

        <h2 className="mb-6 text-xl font-bold text-gray-900 sm:text-2xl">
          {subcategories.length} Subcategories in {category.name}
        </h2>

        {subcategories.length === 0 ? (
          <EmptyState
            title="No subcategories yet"
            description={`"${category.name}" doesn't have any subcategories at the moment.`}
            actionHref="/products"
            actionLabel="Browse Products"
            secondaryHref="/categories"
            secondaryLabel="Other Categories"
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {subcategories.map((sub) => (
              <Link
                key={sub._id}
                href={`/subcategories/${sub._id}?category=${sub.category || category._id}`}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#0aad0a]/40 hover:shadow-md"
              >
                <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-green-50 text-[#0aad0a]">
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
                      d="M3.75 9.75h16.5m-16.5 0A2.25 2.25 0 0 1 6 7.5h12a2.25 2.25 0 0 1 2.25 2.25m-16.5 0v7.5A2.25 2.25 0 0 0 6 19.5h12a2.25 2.25 0 0 0 2.25-2.25v-7.5"
                    />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-800">{sub.name}</h3>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
