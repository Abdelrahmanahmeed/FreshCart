export default function OrdersLoading() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-6 h-8 w-40 animate-pulse rounded bg-gray-200" />
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl border border-gray-100 bg-white"
          />
        ))}
      </div>
    </section>
  );
}
