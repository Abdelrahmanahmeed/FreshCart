import ProductsGridSkeleton from "@/components/ProductsGridSkeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 h-4 w-64 animate-pulse rounded bg-gray-200" />
      <div className="mb-6 h-8 w-56 animate-pulse rounded bg-gray-200" />
      <ProductsGridSkeleton message="Loading products..." />
    </div>
  );
}
