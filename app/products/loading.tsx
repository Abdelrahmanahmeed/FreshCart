export default function ProductsLoading() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex flex-col items-center justify-center py-10">
        <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-white shadow-md">
          <span className="size-9 animate-spin rounded-full border-4 border-emerald-100 border-t-[#0aad0a]" />
        </div>
        <p className="text-base font-semibold text-gray-800">
          Loading products...
        </p>
        <p className="mt-1 text-sm text-gray-500">Please wait a moment</p>
      </div>

      <div className="grid animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, index) => (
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
    </section>
  );
}
