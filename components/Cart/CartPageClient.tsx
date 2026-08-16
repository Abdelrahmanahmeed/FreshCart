"use client";

import CartQtyControl from "@/components/CartQtyControl";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { applyCouponApi } from "@/Services/Cart/ApplyCupon";
import { clearCartApi } from "@/Services/Cart/ClearCartProducts";
import { getUserCart } from "@/Services/Cart/GetUserCart";
import { getGuestCart, replaceGuestCart } from "@/lib/guestCart";
import {
  FREE_SHIPPING_THRESHOLD,
  amountToFreeShipping,
  getBaseShippingFee,
} from "@/lib/shipping";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FiLock, FiShield, FiShoppingCart, FiTag, FiTrash2, FiTruck } from "react-icons/fi";
import { toast } from "sonner";

type CartLine = {
  productId: string;
  title: string;
  imageCover: string;
  price: number;
  count: number;
};

function mapGuestCart(): CartLine[] {
  return getGuestCart().map((item) => ({
    productId: item.productId,
    title: item.title || "Product",
    imageCover: item.imageCover || "/freshcart-logo.svg",
    price: item.price ?? 0,
    count: item.count,
  }));
}

function calcTotal(lines: CartLine[]) {
  return lines.reduce((sum, item) => sum + item.price * item.count, 0);
}

export default function CartPageClient() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [items, setItems] = useState<CartLine[]>([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [discountedTotal, setDiscountedTotal] = useState<number | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [showCoupon, setShowCoupon] = useState(false);
  const [error, setError] = useState("");

  const applyLines = useCallback(
    (lines: CartLine[], total?: number, afterDiscount?: number | null) => {
      setItems(lines);
      setTotalPrice(typeof total === "number" ? total : calcTotal(lines));
      setDiscountedTotal(
        typeof afterDiscount === "number" ? afterDiscount : null
      );
    },
    []
  );

  const loadCart = useCallback(async () => {
    setError("");

    const guestLines = mapGuestCart();
    applyLines(guestLines);
    setLoading(false);

    if (status !== "authenticated") return;

    if (!session?.accessToken) {
      setError("Please sign out and sign in again to sync your cart.");
      return;
    }

    try {
      setSyncing(true);
      const cart = await getUserCart(session.accessToken);
      const lines: CartLine[] = (cart.data?.products ?? [])
        .filter((item) => item?.product && typeof item.product === "object")
        .map((item) => ({
          productId: item.product._id,
          title: item.product.title,
          imageCover: item.product.imageCover,
          price: item.price,
          count: item.count,
        }));

      replaceGuestCart(
        lines.map((line) => ({
          productId: line.productId,
          title: line.title,
          price: line.price,
          imageCover: line.imageCover,
          count: line.count,
        })),
        { silent: true }
      );

      const afterDiscount = cart.data?.totalAfterDiscount;

      applyLines(
        lines,
        cart.data?.totalCartPrice ?? calcTotal(lines),
        typeof afterDiscount === "number" ? afterDiscount : null
      );
      window.dispatchEvent(new Event("cart-count-updated"));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not sync cart from server"
      );
    } finally {
      setSyncing(false);
    }
  }, [applyLines, session?.accessToken, status]);

  useEffect(() => {
    if (status === "loading") return;
    void loadCart();
  }, [status, loadCart]);

  useEffect(() => {
    function onCartUpdated() {
      void loadCart();
    }

    window.addEventListener("cart-updated", onCartUpdated);
    window.addEventListener("storage", onCartUpdated);

    return () => {
      window.removeEventListener("cart-updated", onCartUpdated);
      window.removeEventListener("storage", onCartUpdated);
    };
  }, [loadCart]);

  const itemsCount = useMemo(
    () => items.reduce((sum, item) => sum + item.count, 0),
    [items]
  );

  const savings =
    discountedTotal !== null && discountedTotal < totalPrice
      ? totalPrice - discountedTotal
      : 0;

  const cartSubtotal = discountedTotal ?? totalPrice;
  const shippingFee = getBaseShippingFee(cartSubtotal);
  const remainingForFreeShipping = amountToFreeShipping(cartSubtotal);
  const orderTotal = cartSubtotal + shippingFee;

  async function handleClearCart() {
    if (clearing) return;

    try {
      setClearing(true);

      if (status === "authenticated" && session?.accessToken) {
        await clearCartApi(session.accessToken);
      }

      replaceGuestCart([]);
      setAppliedCoupon("");
      setCouponInput("");
      setDiscountedTotal(null);
      setConfirmClear(false);
      toast.success("Cart cleared");
      await loadCart();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to clear cart");
    } finally {
      setClearing(false);
    }
  }

  async function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (applyingCoupon) return;

    const code = couponInput.trim();
    if (!code) {
      toast.error("Enter a coupon code");
      return;
    }

    if (status !== "authenticated" || !session?.accessToken) {
      toast.error("Please sign in to apply a coupon");
      router.push("/login");
      return;
    }

    try {
      setApplyingCoupon(true);
      const result = await applyCouponApi(code, session.accessToken);
      setAppliedCoupon(code.toUpperCase());
      setDiscountedTotal(
        result.data.totalAfterDiscount ?? result.data.totalCartPrice
      );
      setTotalPrice(result.data.totalCartPrice);
      toast.success("Coupon applied");
      await loadCart();
    } catch (err) {
      setAppliedCoupon("");
      toast.error(err instanceof Error ? err.message : "Invalid coupon");
    } finally {
      setApplyingCoupon(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Shopping Cart"
        description={
          itemsCount > 0
            ? `${itemsCount} item${itemsCount > 1 ? "s" : ""} in your cart`
            : "Review your selected products"
        }
        breadcrumbSteps={[{ name: "Cart" }]}
        icon={<FiShoppingCart className="text-3xl" />}
        gradient="bg-linear-to-br from-emerald-600 via-emerald-500 to-teal-400"
      />

      <section className="bg-gray-50 py-10">
        <div className="container mx-auto px-4">
          {syncing ? (
            <p className="mb-4 text-center text-sm text-emerald-700">
              Syncing your cart...
            </p>
          ) : null}

          {loading || status === "loading" ? (
            <div className="flex min-h-[40vh] items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="size-10 animate-spin rounded-full border-4 border-emerald-100 border-t-[#0aad0a]" />
                <p className="text-sm font-medium text-gray-500">
                  Loading cart...
                </p>
              </div>
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              title="Your cart is empty"
              description={
                error
                  ? error
                  : "Looks like you haven't added anything yet. Start shopping and fill your cart."
              }
              actionHref="/products"
              actionLabel="Browse Products"
              secondaryHref={error ? "/login" : undefined}
              secondaryLabel={error ? "Sign In" : undefined}
            />
          ) : (
            <>
              {error ? (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  {error} Showing your local cart for now.
                </div>
              ) : null}

              <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <div className="space-y-4">
                  {items.map((item) => (
                    <article
                      key={item.productId}
                      className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                    >
                      <Link
                        href={`/products/${item.productId}`}
                        className="relative mx-auto size-28 shrink-0 overflow-hidden rounded-xl bg-gray-50 sm:mx-0"
                      >
                        <Image
                          src={item.imageCover}
                          alt={item.title}
                          fill
                          sizes="112px"
                          className="object-contain p-2"
                        />
                      </Link>

                      <div className="min-w-0 flex-1 space-y-3">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                          <Link
                            href={`/products/${item.productId}`}
                            className="line-clamp-2 font-semibold text-gray-900 transition hover:text-[#0aad0a]"
                          >
                            {item.title}
                          </Link>
                          <p className="shrink-0 text-base font-bold text-gray-900">
                            {(item.price * item.count).toLocaleString()} EGP
                          </p>
                        </div>

                        <p className="text-sm text-gray-500">
                          {item.price.toLocaleString()} EGP each
                        </p>

                        <CartQtyControl
                          productId={item.productId}
                          title={item.title}
                          price={item.price}
                          imageCover={item.imageCover}
                          initialCount={item.count}
                          variant="card"
                        />
                      </div>
                    </article>
                  ))}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <Link
                      href="/products"
                      className="text-sm font-semibold text-[#0aad0a] transition hover:underline"
                    >
                      ← Continue Shopping
                    </Link>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-red-500 transition hover:text-red-600"
                    >
                      <FiTrash2 className="size-4" />
                      Clear all items
                    </button>
                  </div>
                </div>

                <aside className="h-fit lg:sticky lg:top-24">
                  <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="bg-[#0aad0a] px-5 py-4 text-white">
                      <div className="flex items-center gap-2">
                        <FiLock className="size-4" />
                        <h2 className="text-lg font-bold">Order Summary</h2>
                      </div>
                      <p className="mt-1 text-sm text-white/85">
                        {itemsCount} item{itemsCount > 1 ? "s" : ""} in your
                        cart
                      </p>
                    </div>

                    <div className="space-y-4 p-5">
                      <div className="flex items-start gap-3 rounded-xl bg-emerald-50 px-3.5 py-3">
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[#0aad0a]">
                          <FiTruck className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          {shippingFee === 0 ? (
                            <>
                              <p className="text-sm font-bold text-[#0aad0a]">
                                Free Shipping!
                              </p>
                              <p className="text-xs text-emerald-700/80">
                                Your order is over {FREE_SHIPPING_THRESHOLD} EGP
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="text-sm font-bold text-[#0aad0a]">
                                Almost free shipping
                              </p>
                              <p className="text-xs text-emerald-700/80">
                                Add {remainingForFreeShipping.toLocaleString()}{" "}
                                EGP more for free delivery
                              </p>
                              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-emerald-100">
                                <div
                                  className="h-full rounded-full bg-[#0aad0a] transition-all"
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      (cartSubtotal / FREE_SHIPPING_THRESHOLD) *
                                        100
                                    )}%`,
                                  }}
                                />
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2.5 text-sm">
                        <div className="flex items-center justify-between text-gray-600">
                          <span>Subtotal</span>
                          <span className="font-medium text-gray-900">
                            {totalPrice.toLocaleString()} EGP
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-gray-600">
                          <span>Shipping</span>
                          <span
                            className={`font-bold ${
                              shippingFee === 0
                                ? "text-[#0aad0a]"
                                : "text-gray-900"
                            }`}
                          >
                            {shippingFee === 0
                              ? "FREE"
                              : `${shippingFee.toLocaleString()} EGP`}
                          </span>
                        </div>

                        {savings > 0 ? (
                          <div className="flex items-center justify-between text-emerald-700">
                            <span>Discount</span>
                            <span className="font-semibold">
                              -{savings.toLocaleString()} EGP
                            </span>
                          </div>
                        ) : null}

                        <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                          <span className="text-base font-bold text-gray-900">
                            Total
                          </span>
                          <span className="text-xl font-bold text-gray-900">
                            {orderTotal.toLocaleString()} EGP
                          </span>
                        </div>
                      </div>

                      {!showCoupon && !appliedCoupon ? (
                        <button
                          type="button"
                          onClick={() => setShowCoupon(true)}
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-600 transition hover:border-[#0aad0a] hover:bg-emerald-50 hover:text-[#0aad0a]"
                        >
                          <FiTag className="size-4" />
                          Apply Promo Code
                        </button>
                      ) : (
                        <form
                          onSubmit={handleApplyCoupon}
                          className="space-y-2 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-3"
                        >
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={couponInput}
                              onChange={(e) => setCouponInput(e.target.value)}
                              placeholder="Enter promo code"
                              className="h-10 min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none transition focus:border-[#0aad0a] focus:ring-2 focus:ring-[#0aad0a]/15"
                              suppressHydrationWarning
                            />
                            <button
                              type="submit"
                              disabled={applyingCoupon}
                              className="h-10 shrink-0 rounded-lg bg-slate-900 px-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                            >
                              {applyingCoupon ? "..." : "Apply"}
                            </button>
                          </div>
                          {appliedCoupon ? (
                            <p className="text-xs font-medium text-emerald-700">
                              Coupon{" "}
                              <span className="font-bold">{appliedCoupon}</span>{" "}
                              applied
                            </p>
                          ) : (
                            <p className="text-xs text-gray-400">
                              Sign in required to apply coupons
                            </p>
                          )}
                        </form>
                      )}

                      <Link
                        href={
                          status === "authenticated"
                            ? "/checkout"
                            : "/login?callbackUrl=%2Fcheckout"
                        }
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0aad0a] px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#099409]"
                      >
                        <FiLock className="size-4" />
                        {status === "authenticated"
                          ? "Secure Checkout"
                          : "Sign in to Checkout"}
                      </Link>

                      <div className="flex items-center justify-center gap-5 text-xs font-medium text-[#0aad0a]">
                        <span className="inline-flex items-center gap-1.5">
                          <FiShield className="size-3.5 text-sky-500" />
                          Secure Payment
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <FiTruck className="size-3.5 text-sky-500" />
                          Fast Delivery
                        </span>
                      </div>

                      <Link
                        href="/products"
                        className="block text-center text-sm font-semibold text-[#0aad0a] transition hover:underline"
                      >
                        ← Continue Shopping
                      </Link>
                    </div>
                  </div>
                </aside>
              </div>
            </>
          )}
        </div>
      </section>

      {confirmClear ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-gray-900">Clear cart?</h3>
            <p className="mt-2 text-sm text-gray-500">
              This will remove all products from your cart. You can&apos;t undo
              this action.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                disabled={clearing}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleClearCart()}
                disabled={clearing}
                className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {clearing ? "Clearing..." : "Clear"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
