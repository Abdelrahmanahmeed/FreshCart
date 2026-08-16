"use client";

import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { getUserOrders } from "@/Services/Orders/GetUserOrders";
import type { Order, OrderCartItem } from "@/Services/Orders/types";
import { getUserIdFromToken } from "@/lib/jwt";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiChevronRight,
  FiCreditCard,
  FiPackage,
  FiTruck,
} from "react-icons/fi";
import { toast } from "sonner";

function formatDate(value?: string) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function shortId(id: string) {
  return id.slice(-8).toUpperCase();
}

function getItemImage(item: OrderCartItem) {
  return typeof item.product === "string"
    ? "/freshcart-logo.svg"
    : item.product.imageCover || "/freshcart-logo.svg";
}

function getItemTitle(item: OrderCartItem) {
  return typeof item.product === "string"
    ? "Product"
    : item.product.title || "Product";
}

function orderStatusLabel(order: Order) {
  if (order.isDelivered) return "Delivered";
  if (order.isPaid) return "Processing";
  return order.paymentMethodType === "cash" ? "Awaiting delivery" : "Awaiting payment";
}

function OrdersSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-gray-100 bg-white p-5"
        >
          <div className="flex justify-between gap-4">
            <div className="space-y-2">
              <div className="h-3 w-20 rounded bg-gray-100" />
              <div className="h-5 w-36 rounded bg-gray-100" />
              <div className="h-3 w-24 rounded bg-gray-100" />
            </div>
            <div className="space-y-2 text-right">
              <div className="ml-auto h-6 w-24 rounded bg-gray-100" />
              <div className="ml-auto h-3 w-16 rounded bg-gray-100" />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <div className="size-11 rounded-lg bg-gray-100" />
            <div className="size-11 rounded-lg bg-gray-100" />
            <div className="size-11 rounded-lg bg-gray-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function OrdersPageClient() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    if (status === "unauthenticated") {
      toast.error("Please sign in to view your orders");
      router.push("/login");
      return;
    }

    if (status !== "authenticated" || !session?.accessToken) return;

    const userId =
      session.userId ||
      session.user?.id ||
      getUserIdFromToken(session.accessToken);

    if (!userId) {
      setError("User id not found. Please sign out and sign in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");
      const data = await getUserOrders(userId, session.accessToken);
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [router, session, status]);

  useEffect(() => {
    if (status === "loading") return;
    void loadOrders();
  }, [status, loadOrders]);

  const sortedOrders = useMemo(
    () =>
      [...orders].sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime;
      }),
    [orders]
  );

  return (
    <>
      <PageHeader
        title="My Orders"
        description="Track and review your previous orders"
        breadcrumbSteps={[{ name: "Orders" }]}
        icon={<FiPackage className="text-3xl" />}
        gradient="bg-linear-to-br from-emerald-600 via-emerald-500 to-teal-400"
      />

      <section className="bg-gray-50 py-10">
        <div className="container mx-auto max-w-4xl px-4">
          {!loading && !error && sortedOrders.length > 0 ? (
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                <span className="font-semibold text-gray-800">
                  {sortedOrders.length}
                </span>{" "}
                {sortedOrders.length === 1 ? "order" : "orders"}
              </p>
              <Link
                href="/products"
                className="text-sm font-semibold text-[#0aad0a] transition hover:text-[#099409]"
              >
                Shop more
              </Link>
            </div>
          ) : null}

          {loading || status === "loading" ? (
            <OrdersSkeleton />
          ) : error ? (
            <div className="rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-red-50 text-red-500">
                <FiPackage className="size-5" />
              </div>
              <p className="mb-4 font-medium text-red-600">{error}</p>
              <button
                type="button"
                onClick={() => void loadOrders()}
                className="rounded-xl bg-[#0aad0a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#099409]"
              >
                Try Again
              </button>
            </div>
          ) : sortedOrders.length === 0 ? (
            <EmptyState
              title="No orders yet"
              description="When you place an order, it will appear here."
              actionHref="/products"
              actionLabel="Start Shopping"
            />
          ) : (
            <div className="space-y-4">
              {sortedOrders.map((order) => {
                const previews = (order.cartItems || []).slice(0, 3);
                const extraCount = Math.max(
                  0,
                  (order.cartItems?.length || 0) - previews.length
                );

                return (
                  <Link
                    key={order._id}
                    href={`/orders/${order._id}`}
                    className="group block rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium tracking-wide text-gray-400 uppercase">
                          Order
                        </p>
                        <p className="mt-0.5 text-lg font-bold text-gray-900">
                          #{shortId(order._id)}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xl font-bold text-[#0aad0a]">
                          {order.totalOrderPrice.toLocaleString()}{" "}
                          <span className="text-sm font-semibold">EGP</span>
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-gray-500 capitalize">
                          {order.paymentMethodType === "cash" ? (
                            <FiTruck className="size-3.5" />
                          ) : (
                            <FiCreditCard className="size-3.5" />
                          )}
                          {order.paymentMethodType}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center">
                        {previews.map((item, index) => (
                          <div
                            key={item._id}
                            className="relative size-11 overflow-hidden rounded-xl border-2 border-white bg-gray-50 shadow-sm"
                            style={{ marginLeft: index === 0 ? 0 : -10 }}
                          >
                            <Image
                              src={getItemImage(item)}
                              alt={getItemTitle(item)}
                              fill
                              sizes="44px"
                              className="object-contain p-1"
                            />
                          </div>
                        ))}
                        {extraCount > 0 ? (
                          <span className="ml-2 text-xs font-semibold text-gray-500">
                            +{extraCount} more
                          </span>
                        ) : null}
                        <span className="ml-3 text-xs text-gray-400">
                          {order.cartItems?.length || 0}{" "}
                          {(order.cartItems?.length || 0) === 1
                            ? "item"
                            : "items"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            order.isDelivered
                              ? "bg-sky-50 text-sky-700"
                              : order.isPaid
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {orderStatusLabel(order)}
                        </span>
                        <FiChevronRight className="size-4 text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-[#0aad0a]" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
