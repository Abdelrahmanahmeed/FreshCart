"use client";

import { addToCart } from "@/Services/Cart/AddToCart";
import { removeFromCart, updateCartQuantity } from "@/Services/Cart/UpdateCart";
import {
  addToGuestCart,
  getGuestProductCount,
  setGuestProductCount,
} from "@/lib/guestCart";
import { getSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import { toast } from "sonner";

type CartQtyControlProps = {
  productId: string;
  title?: string;
  price?: number;
  imageCover?: string;
  disabled?: boolean;
  variant?: "card" | "button";
  initialCount?: number;
};

function getCountFromApiResponse(
  products: { product: string | { _id?: string }; count: number }[] | undefined,
  productId: string
) {
  if (!products) return undefined;
  const match = products.find((item) => {
    if (typeof item.product === "string") return item.product === productId;
    return item.product?._id === productId;
  });
  return match?.count;
}

export default function CartQtyControl({
  productId,
  title,
  price,
  imageCover,
  disabled = false,
  variant = "card",
  initialCount,
}: CartQtyControlProps) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cartQty, setCartQty] = useState(initialCount ?? 0);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      try {
        const session = await getSession();
        if (!cancelled) {
          setAccessToken(
            (session as { accessToken?: string } | null)?.accessToken || null
          );
        }
      } catch {
        if (!cancelled) setAccessToken(null);
      } finally {
        if (!cancelled) setAuthReady(true);
      }
    }

    void loadSession();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function syncCount() {
      const guestCount = getGuestProductCount(productId);
      if (
        typeof initialCount === "number" &&
        guestCount === 0 &&
        initialCount > 0
      ) {
        setCartQty(initialCount);
        return;
      }
      setCartQty(guestCount || initialCount || 0);
    }

    syncCount();
    window.addEventListener("cart-updated", syncCount);
    window.addEventListener("storage", syncCount);

    return () => {
      window.removeEventListener("cart-updated", syncCount);
      window.removeEventListener("storage", syncCount);
    };
  }, [productId, initialCount]);

  function triggerBump() {
    setBump(true);
    window.setTimeout(() => setBump(false), 220);
  }

  async function changeQuantity(nextCount: number) {
    if (loading || !authReady || disabled) return;

    const previous = cartQty;
    const optimistic = Math.max(0, nextCount);
    setLoading(true);
    setCartQty(optimistic);
    triggerBump();

    try {
      const token = accessToken;
      const isAuth = Boolean(token);

      if (isAuth && token) {
        if (previous === 0 && optimistic > 0) {
          const data = await addToCart(productId, token);
          const apiCount =
            getCountFromApiResponse(data.data.products, productId) ??
            optimistic;
          setCartQty(apiCount);
          setGuestProductCount(productId, apiCount, {
            title,
            price,
            imageCover,
          });
          return;
        }

        if (optimistic <= 0) {
          await removeFromCart(productId, token);
          setCartQty(0);
          setGuestProductCount(productId, 0);
          return;
        }

        const data = await updateCartQuantity(productId, optimistic, token);
        const apiCount =
          getCountFromApiResponse(data.data?.products, productId) ??
          optimistic;
        setCartQty(apiCount);
        setGuestProductCount(productId, apiCount, {
          title,
          price,
          imageCover,
        });
        return;
      }

      if (previous === 0 && optimistic > 0) {
        const cart = addToGuestCart({
          productId,
          title,
          price,
          imageCover,
        });
        setCartQty(
          cart.find((item) => item.productId === productId)?.count ?? 1
        );
        return;
      }

      const updated = setGuestProductCount(productId, optimistic, {
        title,
        price,
        imageCover,
      });
      setCartQty(updated);
    } catch (error) {
      setCartQty(previous);
      toast.error(
        error instanceof Error ? error.message : "Failed to update cart"
      );
    } finally {
      setLoading(false);
    }
  }

  const qtyClass = bump ? "animate-[qty-pop_0.22s_ease-out]" : "";
  const busy = loading || !authReady;

  if (cartQty > 0) {
    if (variant === "button") {
      return (
        <div className="flex h-12 w-full items-center overflow-hidden rounded-xl bg-[#0aad0a] text-white shadow-sm transition-transform active:scale-[0.99]">
          <button
            type="button"
            aria-label={cartQty === 1 ? "Remove from cart" : "Decrease quantity"}
            disabled={busy}
            onClick={() => changeQuantity(cartQty - 1)}
            suppressHydrationWarning
            className="flex h-full w-14 items-center justify-center text-2xl transition hover:bg-[#099409] disabled:opacity-60"
          >
            {cartQty === 1 ? <FiTrash2 className="size-5" /> : "−"}
          </button>
          <span
            className={`flex-1 text-center text-base font-bold tabular-nums ${qtyClass}`}
          >
            {cartQty}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={busy}
            onClick={() => changeQuantity(cartQty + 1)}
            suppressHydrationWarning
            className="flex h-full w-14 items-center justify-center text-2xl transition hover:bg-[#099409] disabled:opacity-60"
          >
            +
          </button>
        </div>
      );
    }

    return (
      <div className="flex h-9 min-w-[88px] items-center overflow-hidden rounded-full bg-[#0aad0a] text-white shadow-sm">
        <button
          type="button"
          aria-label={cartQty === 1 ? "Remove from cart" : "Decrease quantity"}
          disabled={busy}
          suppressHydrationWarning
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            changeQuantity(cartQty - 1);
          }}
          className="flex h-full w-8 items-center justify-center transition hover:bg-[#099409] disabled:opacity-60"
        >
          {cartQty === 1 ? (
            <FiTrash2 className="size-3.5" />
          ) : (
            <span className="text-lg leading-none">−</span>
          )}
        </button>
        <span
          className={`min-w-6 text-center text-sm font-bold tabular-nums ${qtyClass}`}
        >
          {cartQty}
        </span>
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={busy}
          suppressHydrationWarning
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            changeQuantity(cartQty + 1);
          }}
          className="flex h-full w-8 items-center justify-center text-lg leading-none transition hover:bg-[#099409] disabled:opacity-60"
        >
          +
        </button>
      </div>
    );
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={() => changeQuantity(1)}
        disabled={disabled || busy}
        suppressHydrationWarning
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0aad0a] px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-[#099409] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg
          className="size-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.8}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
          />
        </svg>
        {loading ? "Adding..." : "Add to Cart"}
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-label="Add to cart"
      disabled={disabled || busy}
      suppressHydrationWarning
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        changeQuantity(1);
      }}
      className="flex size-9 items-center justify-center rounded-full bg-[#0aad0a] text-white shadow-sm transition hover:scale-105 hover:bg-[#099409] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      ) : (
        <svg
          className="size-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4.5v15m7.5-7.5h-15"
          />
        </svg>
      )}
    </button>
  );
}
