export default function Loading() {
  return (
    <div>
      <div className="bg-[#0aad0a] px-4 py-10">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="mb-4 h-4 w-64 rounded bg-white/25" />
          <div className="flex items-center gap-5">
            <div className="size-20 rounded-xl bg-white/25 sm:size-24" />
            <div className="space-y-3">
              <div className="h-9 w-56 rounded bg-white/25" />
              <div className="h-4 w-72 rounded bg-white/25" />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="size-5 animate-spin rounded-full border-4 border-gray-200 border-t-[#0aad0a]" />
          <p className="text-sm font-medium text-gray-600">
            Loading subcategories...
          </p>
        </div>

        <div className="mb-6 h-7 w-80 animate-pulse rounded bg-gray-200" />

        <div className="grid animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 12 }).map((_, index) => (
            <div
              key={index}
              className="rounded-xl border border-gray-100 bg-white p-5"
            >
              <div className="mb-4 size-10 rounded-lg bg-gray-200" />
              <div className="h-5 w-3/4 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
