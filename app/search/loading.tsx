export default function SearchLoading() {
  return (
    <section className="bg-[#fafafa] py-8">
      <div className="mx-auto grid max-w-7xl gap-5 px-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="hidden h-[28rem] animate-pulse rounded-2xl bg-white lg:block" />
        <div className="space-y-4">
          <div className="h-14 animate-pulse rounded-2xl bg-white" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-72 animate-pulse rounded-xl border border-gray-100 bg-white"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
