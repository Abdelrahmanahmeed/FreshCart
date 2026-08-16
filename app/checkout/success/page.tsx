"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FiCheckCircle, FiCopy, FiPackage, FiShoppingBag } from "react-icons/fi";
import { toast } from "sonner";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  function copyOrderId() {
    if (!orderId) return;
    void navigator.clipboard.writeText(orderId);
    toast.success("Order ID copied");
  }

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-emerald-50 via-gray-50 to-gray-50 py-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,_rgba(10,173,10,0.12),_transparent_70%)]" />

      <div className="container relative mx-auto max-w-lg px-4 text-center">
        <div className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-emerald-50 text-[#0aad0a] shadow-[0_0_0_8px_rgba(10,173,10,0.08)]">
            <FiCheckCircle className="size-8" />
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Order placed successfully
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            Thanks for shopping with FreshCart. We&apos;re preparing your order
            — you can track it anytime from My Orders.
          </p>

          {orderId ? (
            <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 text-left">
              <p className="text-xs font-semibold tracking-wide text-emerald-700 uppercase">
                Order ID
              </p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <code className="truncate text-sm font-semibold text-gray-900">
                  {orderId}
                </code>
                <button
                  type="button"
                  onClick={copyOrderId}
                  className="shrink-0 rounded-lg p-2 text-[#0aad0a] transition hover:bg-white"
                  aria-label="Copy order ID"
                >
                  <FiCopy className="size-4" />
                </button>
              </div>
            </div>
          ) : null}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link
              href={orderId ? `/orders/${orderId}` : "/orders"}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0aad0a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#099409]"
            >
              <FiPackage className="size-4" />
              {orderId ? "View This Order" : "View My Orders"}
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              <FiShoppingBag className="size-4" />
              Continue Shopping
            </Link>
          </div>

          <Link
            href="/"
            className="mt-4 inline-block text-sm font-medium text-gray-400 transition hover:text-[#0aad0a]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <span className="size-9 animate-spin rounded-full border-4 border-emerald-100 border-t-[#0aad0a]" />
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}
