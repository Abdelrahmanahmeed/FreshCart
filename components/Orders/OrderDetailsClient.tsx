"use client";

import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { getOrderById } from "@/Services/Orders/GetOrderById";
import type { Order, OrderCartItem } from "@/Services/Orders/types";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  FiCheck,
  FiCopy,
  FiCreditCard,
  FiMapPin,
  FiPackage,
  FiTruck,
} from "react-icons/fi";
import { toast } from "sonner";

type OrderDetailsClientProps = {
  orderId: string;
};

function formatDate(value?: string) {
  if (!value) return "-";
  return new Date(value).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function shortId(id: string) {
  return id.slice(-8).toUpperCase();
}

function getItemTitle(item: OrderCartItem) {
  return typeof item.product === "string"
    ? "Product"
    : item.product.title || "Product";
}

function getItemImage(item: OrderCartItem) {
  return typeof item.product === "string"
    ? "/freshcart-logo.svg"
    : item.product.imageCover || "/freshcart-logo.svg";
}

function getItemProductId(item: OrderCartItem) {
  return typeof item.product === "string" ? null : item.product._id || null;
}

function StatusStepper({ order }: { order: Order }) {
  const steps = [
    { key: "placed", label: "Placed", done: true },
    {
      key: "paid",
      label: order.paymentMethodType === "cash" ? "Cash on delivery" : "Paid",
      done: order.isPaid || order.paymentMethodType === "cash",
    },
    { key: "delivered", label: "Delivered", done: order.isDelivered },
  ];

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        {steps.map((step, index) => (
          <div key={step.key} className="flex flex-1 items-center">
            <div className="flex flex-col items-center gap-2 text-center">
              <div
                className={`flex size-9 items-center justify-center rounded-full text-sm font-bold transition ${
                  step.done
                    ? "bg-[#0aad0a] text-white"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {step.done ? <FiCheck className="size-4" /> : index + 1}
              </div>
              <span
                className={`text-xs font-semibold ${
                  step.done ? "text-gray-800" : "text-gray-400"
                }`}
              >
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 ? (
              <div
                className={`mx-2 mb-5 h-0.5 flex-1 rounded ${
                  steps[index + 1].done || step.done
                    ? "bg-emerald-200"
                    : "bg-gray-100"
                }`}
              />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="grid animate-pulse gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <div className="h-24 rounded-2xl bg-white" />
        <div className="h-28 rounded-2xl bg-white" />
        <div className="h-28 rounded-2xl bg-white" />
      </div>
      <div className="h-72 rounded-2xl bg-white" />
    </div>
  );
}

export default function OrderDetailsClient({
  orderId,
}: OrderDetailsClientProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const loadOrder = useCallback(async () => {
    if (status === "unauthenticated") {
      toast.error("Please sign in to view this order");
      router.push("/login");
      return;
    }

    if (status !== "authenticated" || !session?.accessToken) return;

    try {
      setLoading(true);
      setError("");
      const data = await getOrderById(orderId, session.accessToken);
      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load order");
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [orderId, router, session?.accessToken, status]);

  useEffect(() => {
    if (status === "loading") return;
    void loadOrder();
  }, [status, loadOrder]);

  const copyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(orderId);
      setCopied(true);
      toast.success("Order ID copied");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy order ID");
    }
  };

  return (
    <>
      <PageHeader
        title="Order Details"
        description={`Order #${shortId(orderId)}`}
        breadcrumbSteps={[
          { name: "Orders", href: "/orders" },
          { name: "Details" },
        ]}
        icon={<FiPackage className="text-3xl" />}
        gradient="bg-linear-to-br from-emerald-600 via-emerald-500 to-teal-400"
      />

      <section className="bg-gray-50 py-10">
        <div className="container mx-auto max-w-5xl px-4">
          {loading || status === "loading" ? (
            <DetailsSkeleton />
          ) : error || !order ? (
            <EmptyState
              title="Order not found"
              description={error || "We couldn't find this order."}
              actionHref="/orders"
              actionLabel="Back to Orders"
            />
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm">
                <div>
                  <p className="text-xs font-medium tracking-wide text-gray-400 uppercase">
                    Order ID
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <p className="font-mono text-sm font-semibold text-gray-900 sm:text-base">
                      {order._id}
                    </p>
                    <button
                      type="button"
                      onClick={() => void copyOrderId()}
                      className="rounded-lg p-1.5 text-gray-400 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                      aria-label="Copy order ID"
                    >
                      {copied ? (
                        <FiCheck className="size-4 text-[#0aad0a]" />
                      ) : (
                        <FiCopy className="size-4" />
                      )}
                    </button>
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    Placed on {formatDate(order.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      order.isPaid
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {order.isPaid ? "Paid" : "Unpaid"}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      order.isDelivered
                        ? "bg-sky-50 text-sky-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {order.isDelivered ? "Delivered" : "In progress"}
                  </span>
                </div>
              </div>

              <StatusStepper order={order} />

              <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                <div className="space-y-4">
                  <h2 className="text-sm font-semibold tracking-wide text-gray-500 uppercase">
                    Items ({order.cartItems?.length || 0})
                  </h2>

                  {(order.cartItems || []).map((item) => {
                    const productId = getItemProductId(item);
                    const title = getItemTitle(item);
                    const content = (
                      <>
                        <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-gray-50">
                          <Image
                            src={getItemImage(item)}
                            alt={title}
                            fill
                            sizes="80px"
                            className="object-contain p-2"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-gray-900 transition group-hover:text-[#0aad0a]">
                            {title}
                          </h3>
                          <p className="mt-1 text-sm text-gray-500">
                            {item.price.toLocaleString()} EGP × {item.count}
                          </p>
                          <p className="mt-2 font-bold text-gray-900">
                            {(item.price * item.count).toLocaleString()} EGP
                          </p>
                        </div>
                      </>
                    );

                    return productId ? (
                      <Link
                        key={item._id}
                        href={`/products/${productId}`}
                        className="group flex gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
                      >
                        {content}
                      </Link>
                    ) : (
                      <article
                        key={item._id}
                        className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
                      >
                        {content}
                      </article>
                    );
                  })}
                </div>

                <aside className="h-fit space-y-4 lg:sticky lg:top-24">
                  <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 text-lg font-bold text-gray-900">
                      Summary
                    </h2>
                    <div className="space-y-3 text-sm text-gray-600">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5">
                          {order.paymentMethodType === "cash" ? (
                            <FiTruck className="size-3.5" />
                          ) : (
                            <FiCreditCard className="size-3.5" />
                          )}
                          Payment
                        </span>
                        <span className="font-medium capitalize text-gray-900">
                          {order.paymentMethodType}
                        </span>
                      </div>
                      {(order.taxPrice ?? 0) > 0 ? (
                        <div className="flex justify-between">
                          <span>Tax</span>
                          <span className="font-medium text-gray-900">
                            {order.taxPrice!.toLocaleString()} EGP
                          </span>
                        </div>
                      ) : null}
                      <div className="flex justify-between">
                        <span>Shipping</span>
                        <span className="font-medium text-gray-900">
                          {(order.shippingPrice ?? 0) === 0
                            ? "Free"
                            : `${(order.shippingPrice ?? 0).toLocaleString()} EGP`}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-gray-100 pt-3 text-base">
                        <span className="font-semibold text-gray-900">Total</span>
                        <span className="font-bold text-[#0aad0a]">
                          {order.totalOrderPrice.toLocaleString()} EGP
                        </span>
                      </div>
                    </div>
                  </div>

                  {order.shippingAddress ? (
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                      <p className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-gray-900">
                        <FiMapPin className="size-4 text-[#0aad0a]" />
                        Shipping Address
                      </p>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p>{order.shippingAddress.details}</p>
                        <p>
                          {order.shippingAddress.city}
                          {order.shippingAddress.postalCode
                            ? `, ${order.shippingAddress.postalCode}`
                            : ""}
                        </p>
                        <p className="font-medium text-gray-800">
                          {order.shippingAddress.phone}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  <div className="flex flex-col gap-2">
                    <Link
                      href="/orders"
                      className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                    >
                      Back to Orders
                    </Link>
                    <Link
                      href="/products"
                      className="rounded-xl bg-[#0aad0a] px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#099409]"
                    >
                      Continue Shopping
                    </Link>
                  </div>
                </aside>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
