"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function CategoryError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 text-center">
      <h1 className="mb-2 text-2xl font-bold text-gray-900">
        Something went wrong
      </h1>
      <p className="mb-6 text-sm text-gray-500">
        Failed to load this category. Please try again.
      </p>
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-[#0aad0a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#099409]"
        >
          Try again
        </button>
        <Link
          href="/categories"
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Back to Categories
        </Link>
      </div>
    </section>
  );
}
