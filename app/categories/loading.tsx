export default function Loading() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="size-5 animate-spin rounded-full border-4 border-gray-200 border-t-[#0aad0a]" />
        <p className="text-sm font-medium text-gray-600">Loading categories...</p>
      </div>

      <div className="mb-6 h-8 w-56 animate-pulse rounded bg-gray-200" />

      <div className="grid animate-pulse grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 10 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col items-center rounded-xl border border-gray-100 bg-white p-5"
          >
            <div className="mb-4 size-28 rounded-full bg-gray-200 sm:size-32" />
            <div className="h-4 w-20 rounded bg-gray-200" />
          </div>
        ))}
      </div>
    </section>
  );
}
