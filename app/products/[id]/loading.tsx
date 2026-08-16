export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="size-6 animate-spin rounded-full border-4 border-gray-200 border-t-[#0aad0a]" />
        <p className="text-sm font-medium text-gray-600">Loading product...</p>
      </div>

      <div className="grid animate-pulse gap-8 lg:grid-cols-2">
        <div>
          <div className="mb-4 aspect-square rounded-xl bg-gray-200" />
          <div className="flex gap-3">
            <div className="size-20 rounded-lg bg-gray-200" />
            <div className="size-20 rounded-lg bg-gray-200" />
            <div className="size-20 rounded-lg bg-gray-200" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="h-6 w-40 rounded bg-gray-200" />
          <div className="h-9 w-3/4 rounded bg-gray-200" />
          <div className="h-5 w-32 rounded bg-gray-200" />
          <div className="h-10 w-48 rounded bg-gray-200" />
          <div className="h-24 w-full rounded bg-gray-200" />
          <div className="h-12 w-full rounded bg-gray-200" />
          <div className="h-12 w-full rounded bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
