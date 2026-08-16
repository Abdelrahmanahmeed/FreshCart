import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[50vh] max-w-7xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="mb-2 text-sm font-semibold tracking-wide text-[#0aad0a] uppercase">
        404
      </p>
      <h1 className="mb-3 text-3xl font-bold text-gray-900">Page not found</h1>
      <p className="mb-8 max-w-md text-sm text-gray-500">
        The page you are looking for does not exist or may have been moved.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-[#0aad0a] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#099409]"
        >
          Go Home
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          Browse Products
        </Link>
      </div>
    </section>
  );
}
