"use client";

import CartQtyControl from "@/components/CartQtyControl";
import EmptyState from "@/components/EmptyState";
import { getWishlist } from "@/Services/Wishlist/GetWishList";
import { removeFromWishlist } from "@/Services/Wishlist/RemoveFromWishlist";
import type { Product } from "@/Services/Prodcuts/GetAllProducts";
import { Api_url } from "@/Services/api";
import {
  getWishlistIds,
  removeWishlistId,
  setWishlistIds,
} from "@/lib/wishlist";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FiHeart, FiTrash2 } from "react-icons/fi";
import { toast } from "sonner";

function productId(product: Product) {
  return product._id || product.id;
}

async function fetchProductsByIds(ids: string[]): Promise<Product[]> {
  if (ids.length === 0) return [];

  try {
    const response = await fetch(`${Api_url}/products?limit=50`, {
      cache: "no-store",
    });
    if (!response.ok) return [];
    const data = await response.json();
    const products = Array.isArray(data.data) ? (data.data as Product[]) : [];
    const idSet = new Set(ids);
    return products.filter((item) => idSet.has(item._id || item.id));
  } catch {
    return [];
  }
}

export default function WishlistPageClient() {
  const { data: session, status } = useSession();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const loadWishlist = useCallback(async () => {
    if (status === "loading") return;

    try {
      setLoading(true);

      if (status === "authenticated" && session?.accessToken) {
        const result = await getWishlist(session.accessToken);
        const products = result.data ?? [];
        setItems(products);
        setWishlistIds(products.map(productId));
        return;
      }

      // Guest: local wishlist IDs resolved against catalog
      const ids = getWishlistIds();
      const products = await fetchProductsByIds(ids);
      setItems(products);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load wishlist"
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken, status]);

  useEffect(() => {
    void loadWishlist();

    function onWishlistUpdated() {
      if (status === "unauthenticated") {
        void loadWishlist();
      }
    }

    window.addEventListener("wishlist-updated", onWishlistUpdated);
    return () => window.removeEventListener("wishlist-updated", onWishlistUpdated);
  }, [status, loadWishlist]);

  async function handleRemove(id: string) {
    if (removingId) return;

    const previous = items;
    setRemovingId(id);
    setItems((current) => current.filter((item) => productId(item) !== id));

    try {
      if (session?.accessToken) {
        const result = await removeFromWishlist(id, session.accessToken);
        if (result.data) {
          setWishlistIds(result.data);
        } else {
          setWishlistIds(
            previous.filter((item) => productId(item) !== id).map(productId)
          );
        }
      } else {
        removeWishlistId(id);
      }
      toast.success("Removed from wishlist");
    } catch (error) {
      setItems(previous);
      toast.error(
        error instanceof Error ? error.message : "Failed to remove item"
      );
    } finally {
      setRemovingId(null);
    }
  }

  if (status === "loading" || loading) {
    return (
      <section className="bg-gray-50 py-10">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="mb-8 flex items-center gap-4">
            <div className="size-14 animate-pulse rounded-2xl bg-gray-200" />
            <div className="space-y-2">
              <div className="h-7 w-40 animate-pulse rounded bg-gray-200" />
              <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
            </div>
          </div>
          <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex animate-pulse gap-4 border-b border-gray-50 py-4 last:border-0"
              >
                <div className="size-20 rounded-xl bg-gray-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/3 rounded bg-gray-100" />
                  <div className="h-3 w-1/4 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-gray-50 py-8 sm:py-10">
      <div className="container mx-auto max-w-6xl px-4">
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-400">
          <Link href="/" className="transition hover:text-[#0aad0a]">
            Home
          </Link>
          <span>/</span>
          <span className="font-medium text-gray-700">Wishlist</span>
        </nav>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
              <FiHeart className="size-7 fill-current" />
            </span>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
              <p className="mt-1 text-sm text-gray-500">
                {items.length} item{items.length === 1 ? "" : "s"} saved
                {status !== "authenticated" ? " on this device" : ""}
              </p>
            </div>
          </div>
          {status !== "authenticated" ? (
            <p className="text-sm text-gray-500">
              <Link
                href="/login?callbackUrl=%2Fwishlist"
                className="font-semibold text-[#0aad0a] hover:underline"
              >
                Sign in
              </Link>{" "}
              to sync wishlist across devices.
            </p>
          ) : null}
        </div>

        {items.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Save products you love and find them here anytime."
            actionHref="/products"
            actionLabel="Start Shopping"
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="hidden grid-cols-[minmax(0,1.6fr)_140px_120px_220px] gap-4 border-b border-gray-100 px-5 py-3 text-xs font-semibold tracking-wide text-gray-400 uppercase md:grid">
              <span>Product</span>
              <span>Price</span>
              <span>Status</span>
              <span className="text-right">Actions</span>
            </div>

            <div className="divide-y divide-gray-50">
              {items.map((item) => {
                const id = productId(item);
                const price =
                  typeof item.priceAfterDiscount === "number" &&
                  item.priceAfterDiscount < item.price
                    ? item.priceAfterDiscount
                    : item.price;
                const inStock = (item.quantity ?? 0) > 0;

                return (
                  <article
                    key={id}
                    className="grid gap-4 px-4 py-4 sm:px-5 md:grid-cols-[minmax(0,1.6fr)_140px_120px_220px] md:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                      <Link
                        href={`/products/${id}`}
                        className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-gray-50 sm:size-20"
                      >
                        <Image
                          src={item.imageCover || "/freshcart-logo.svg"}
                          alt={item.title}
                          fill
                          sizes="80px"
                          className="object-contain p-1.5"
                        />
                      </Link>
                      <div className="min-w-0">
                        <Link
                          href={`/products/${id}`}
                          className="line-clamp-2 font-semibold text-gray-900 transition hover:text-[#0aad0a]"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-1 text-sm text-gray-400">
                          {item.category?.name || "Product"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:block">
                      <span className="text-xs font-semibold tracking-wide text-gray-400 uppercase md:hidden">
                        Price
                      </span>
                      <p className="font-bold text-gray-900">
                        {price.toLocaleString()} EGP
                      </p>
                    </div>

                    <div className="flex items-center justify-between md:block">
                      <span className="text-xs font-semibold tracking-wide text-gray-400 uppercase md:hidden">
                        Status
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                          inStock ? "text-[#0aad0a]" : "text-red-500"
                        }`}
                      >
                        <span
                          className={`size-2 rounded-full ${
                            inStock ? "bg-[#0aad0a]" : "bg-red-500"
                          }`}
                        />
                        {inStock ? "In Stock" : "Out of Stock"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 md:justify-end">
                      <div className="min-w-0 flex-1 md:flex-none">
                        <CartQtyControl
                          productId={id}
                          title={item.title}
                          price={price}
                          imageCover={item.imageCover}
                          variant="button"
                          disabled={!inStock}
                        />
                      </div>
                      <button
                        type="button"
                        aria-label="Remove from wishlist"
                        disabled={removingId === id}
                        onClick={() => void handleRemove(id)}
                        className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500 disabled:opacity-60"
                      >
                        {removingId === id ? (
                          <span className="size-4 animate-spin rounded-full border-2 border-gray-300 border-t-red-500" />
                        ) : (
                          <FiTrash2 className="size-4" />
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0aad0a] transition hover:underline"
          >
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </section>
  );
}
