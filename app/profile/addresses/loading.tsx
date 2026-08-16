export default function AddressesLoading() {
  return (
    <div className="min-h-[60vh] bg-gray-50">
      <div className="bg-[#0aad0a] px-4 py-14">
        <div className="container mx-auto max-w-6xl animate-pulse">
          <div className="mb-6 h-4 w-48 rounded bg-white/25" />
          <div className="flex items-center gap-5">
            <div className="size-16 rounded-2xl bg-white/25" />
            <div className="space-y-2">
              <div className="h-9 w-48 rounded bg-white/30" />
              <div className="h-4 w-72 rounded bg-white/20" />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto flex max-w-6xl flex-col items-center px-4 py-16">
        <div className="mb-4 size-10 animate-spin rounded-full border-4 border-emerald-100 border-t-[#0aad0a]" />
        <p className="text-sm font-medium text-gray-600">
          Loading your addresses...
        </p>
      </div>
    </div>
  );
}
