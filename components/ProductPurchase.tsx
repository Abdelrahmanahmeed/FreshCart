"use client";

import { addToCart } from "@/Services/Cart/AddToCart";
import { updateCartQuantity } from "@/Services/Cart/UpdateCart";
import {
  addToGuestCart,
  getGuestProductCount,
  setGuestProductCount,
} from "@/lib/guestCart";
import { getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type ProductPurchaseProps = {
  productId: string;
  title: string;
  price: number;
  imageCover: string;
  maxQuantity: number;
  inStock: boolean;
};

export default function ProductPurchase({
  productId,
  title,
  price,
  imageCover,
  maxQuantity,
  inStock,
}: ProductPurchaseProps) {
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const totalPrice = (price * qty).toFixed(2);
  const disabled = !inStock || busy || maxQuantity <= 0;

  async function addQuantityToCart(quantity: number) {
    const session = await getSession();
    const token = (session as { accessToken?: string } | null)?.accessToken;
    const current = getGuestProductCount(productId);
    const next = Math.min(maxQuantity || quantity, current + quantity);

    if (token) {
      if (current === 0) {
        await addToCart(productId, token);
      }
      await updateCartQuantity(productId, Math.max(1, next), token);
      setGuestProductCount(productId, Math.max(1, next), {
        title,
        price,
        imageCover,
      });
      return;
    }

    if (current === 0) {
      addToGuestCart({
        productId,
        count: quantity,
        title,
        price,
        imageCover,
      });
    } else {
      setGuestProductCount(productId, next, { title, price, imageCover });
    }
  }

  async function handleAddToCart() {
    if (disabled) return;
    try {
      setBusy(true);
      await addQuantityToCart(qty);
      toast.success(
        qty === 1 ? "Added to cart" : `Added ${qty} items to cart`
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add to cart"
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleBuyNow() {
    if (disabled) return;
    try {
      setBusy(true);
      await addQuantityToCart(qty);
      toast.success("Added to cart");
      router.push("/cart");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add to cart"
      );
      setBusy(false);
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center overflow-hidden rounded-lg border border-gray-300">
          <button
            type="button"
            disabled={disabled}
            onClick={() => setQty((prev) => Math.max(1, prev - 1))}
            className="px-3 py-2 text-lg text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            aria-label="Decrease quantity"
            suppressHydrationWarning
          >
            −
          </button>
          <input
            type="text"
            readOnly
            value={qty}
            className="w-12 border-x border-gray-300 py-2 text-center text-sm outline-none"
            suppressHydrationWarning
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              setQty((prev) => Math.min(maxQuantity || 1, prev + 1))
            }
            className="px-3 py-2 text-lg text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            aria-label="Increase quantity"
            suppressHydrationWarning
          >
            +
          </button>
        </div>
        <span className="text-sm text-gray-500">{maxQuantity} available</span>
      </div>

      <div className="mb-5 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
        <span className="text-sm font-medium text-gray-600">Total Price</span>
        <span className="text-lg font-bold text-[#0aad0a]">
          {totalPrice} EGP
        </span>
      </div>

      <div className="mb-4 space-y-3">
        <button
          type="button"
          disabled={disabled}
          onClick={() => void handleAddToCart()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0aad0a] px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-[#099409] disabled:cursor-not-allowed disabled:opacity-60"
          suppressHydrationWarning
        >
          {busy ? "Adding..." : "Add to Cart"}
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => void handleBuyNow()}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          suppressHydrationWarning
        >
          <svg
            className="size-5"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M13 2 4.5 13.5h5.25L9.5 22 19.5 9.5h-5.25L13 2Z" />
          </svg>
          Buy Now
        </button>
      </div>
    </>
  );
}
