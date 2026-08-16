"use client";

import { addToWishlist } from "@/Services/Wishlist/AddToWishList";
import { removeFromWishlist } from "@/Services/Wishlist/RemoveFromWishlist";
import { isInWishlist, setWishlistIds } from "@/lib/wishlist";
import { getSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type ProductWishlistButtonProps = {
  productId: string;
};

export default function ProductWishlistButton({
  productId,
}: ProductWishlistButtonProps) {
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    function syncWishlist() {
      setLiked(isInWishlist(productId));
    }

    syncWishlist();
    window.addEventListener("wishlist-updated", syncWishlist);
    return () => window.removeEventListener("wishlist-updated", syncWishlist);
  }, [productId]);

  async function handleWishlist() {
    if (loading) return;

    try {
      setLoading(true);
      const session = await getSession();
      const token = (session as { accessToken?: string } | null)?.accessToken;

      if (!token) {
        toast.error("Please sign in to use wishlist");
        window.location.href = `/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`;
        return;
      }

      if (liked) {
        const result = await removeFromWishlist(productId, token);
        if (result.data) setWishlistIds(result.data);
        setLiked(false);
        toast.success("Removed from wishlist");
      } else {
        const result = await addToWishlist(productId, token);
        if (result.data) setWishlistIds(result.data);
        setLiked(true);
        toast.success("Added to wishlist");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Wishlist update failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleWishlist()}
      disabled={loading}
      aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
      className={`flex items-center gap-2 text-sm transition disabled:opacity-60 ${
        liked
          ? "font-semibold text-red-500 hover:text-red-600"
          : "text-gray-600 hover:text-[#0aad0a]"
      }`}
      suppressHydrationWarning
    >
      <svg
        className="size-5"
        viewBox="0 0 24 24"
        fill={liked ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
        />
      </svg>
      {loading
        ? "Updating..."
        : liked
          ? "In Wishlist"
          : "Add to Wishlist"}
    </button>
  );
}
