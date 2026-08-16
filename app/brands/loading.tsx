export default function BrandsLoading() {
  return (
    <div>
      <div className="animate-pulse bg-violet-500 px-4 py-14">
        <div className="container mx-auto">
          <div className="mb-6 h-4 w-40 rounded bg-white/30" />
          <div className="flex items-center gap-5">
            <div className="size-16 rounded-2xl bg-white/30" />
            <div className="space-y-2">
              <div className="h-9 w-48 rounded bg-white/30" />
              <div className="h-4 w-72 rounded bg-white/30" />
            </div>
          </div>
        </div>
      </div>

      <section className="bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="mb-6 flex items-center gap-3">
            <span className="size-5 animate-spin rounded-full border-4 border-gray-200 border-t-violet-600" />
            <p className="text-sm font-medium text-gray-600">Loading brands...</p>
          </div>

          <div className="grid animate-pulse grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {Array.from({ length: 12 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-gray-100 bg-white p-4"
              >
                <div className="mb-3 aspect-square rounded-xl bg-gray-200" />
                <div className="mx-auto h-4 w-20 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
