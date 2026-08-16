export default function BrandDetailsLoading() {
  return (
    <div className="min-h-[70vh] bg-gray-50">
      <div className="animate-pulse bg-violet-500 px-4 py-14">
        <div className="container mx-auto">
          <div className="mb-6 h-4 w-48 rounded bg-white/25" />
          <div className="flex items-center gap-5">
            <div className="size-16 rounded-2xl bg-white/25" />
            <div className="space-y-2">
              <div className="h-9 w-52 rounded bg-white/30" />
              <div className="h-4 w-64 rounded bg-white/20" />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto flex flex-col items-center px-4 py-16">
        <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-white shadow-md">
          <span className="size-9 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
        </div>
        <p className="text-base font-semibold text-gray-800">
          Loading brand products...
        </p>
        <p className="mt-1 text-sm text-gray-500">
          Please wait a moment
        </p>

        <div className="mt-10 grid w-full animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="rounded-xl border border-gray-100 bg-white p-3"
            >
              <div className="mb-3 aspect-square rounded-lg bg-gray-200" />
              <div className="mb-2 h-3 w-20 rounded bg-gray-200" />
              <div className="mb-2 h-4 w-full rounded bg-gray-200" />
              <div className="h-4 w-16 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
