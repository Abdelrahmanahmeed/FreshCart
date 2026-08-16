export default function ProductsGridSkeleton({
  count = 10,
  message = "Loading...",
}: {
  count?: number;
  message?: string;
}) {
  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <span className="size-6 animate-spin rounded-full border-4 border-gray-200 border-t-[#0aad0a]" />
        <p className="text-sm font-medium text-gray-600">{message}</p>
      </div>

      <div className="grid animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-gray-100 bg-white p-3"
          >
            <div className="mb-3 aspect-square rounded-lg bg-gray-200" />
            <div className="mb-2 h-3 w-20 rounded bg-gray-200" />
            <div className="mb-2 h-4 w-full rounded bg-gray-200" />
            <div className="mb-3 h-3 w-24 rounded bg-gray-200" />
            <div className="flex items-center justify-between">
              <div className="h-4 w-16 rounded bg-gray-200" />
              <div className="size-9 rounded-full bg-gray-200" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
