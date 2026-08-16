"use client";

import Link, { useLinkStatus } from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import CartQtyControl from "@/components/CartQtyControl";
import { addToWishlist } from "@/Services/Wishlist/AddToWishList";
import { removeFromWishlist } from "@/Services/Wishlist/RemoveFromWishlist";
import {
  isInWishlist,
  setWishlistIds,
} from "@/lib/wishlist";
import { getSession } from "next-auth/react";
import { toast } from "sonner";

type ProductCardProps = {
  id: string;
  title: string;
  imageCover: string;
  price: number;
  priceAfterDiscount?: number;
  ratingsAverage: number;
  ratingsQuantity: number;
  category: {
    name: string;
  };
  brandName?: string;
};

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, index) => {
        const filled = index + 1 <= Math.round(rating);

        return (
          <svg
            key={index}
            className={`size-3.5 ${filled ? "text-amber-400" : "text-gray-300"}`}
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      })}
    </div>
  );
}

function CardLoading() {
  const { pending } = useLinkStatus();

  if (!pending) return null;

  return (
    <span className="absolute inset-0 z-20 flex items-center justify-center rounded-xl bg-white/70">
      <span className="size-8 animate-spin rounded-full border-4 border-gray-200 border-t-[#0aad0a]" />
    </span>
  );
}

export default function ProductCard({
  id,
  title,
  imageCover,
  price,
  priceAfterDiscount,
  ratingsAverage,
  ratingsQuantity,
  category,
}: ProductCardProps) {
  const productHref = `/products/${id}`;
  const [liked, setLiked] = useState(false);
  const [wishLoading, setWishLoading] = useState(false);

  useEffect(() => {
    setLiked(isInWishlist(id));

    function syncWishlist() {
      setLiked(isInWishlist(id));
    }

    window.addEventListener("wishlist-updated", syncWishlist);
    window.addEventListener("storage", syncWishlist);
    return () => {
      window.removeEventListener("wishlist-updated", syncWishlist);
      window.removeEventListener("storage", syncWishlist);
    };
  }, [id]);

  const hasDiscount =
    typeof priceAfterDiscount === "number" && priceAfterDiscount < price;
  const discountPercent = hasDiscount
    ? Math.round(((price - priceAfterDiscount) / price) * 100)
    : 0;
  const unitPrice = hasDiscount ? priceAfterDiscount : price;

  async function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (wishLoading) return;

    try {
      setWishLoading(true);
      const session = await getSession();
      const token = (session as { accessToken?: string } | null)?.accessToken;

      if (!token) {
        toast.error("Please sign in to use wishlist");
        window.location.href = `/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`;
        return;
      }

      if (liked) {
        const result = await removeFromWishlist(id, token);
        if (result.data) setWishlistIds(result.data);
        setLiked(false);
        toast.success("Removed from wishlist");
      } else {
        const result = await addToWishlist(id, token);
        if (result.data) setWishlistIds(result.data);
        setLiked(true);
        toast.success("Added to wishlist");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Wishlist update failed"
      );
    } finally {
      setWishLoading(false);
    }
  }

  return (
    <article className="group relative flex h-full flex-col rounded-xl border border-gray-200 bg-white p-3 transition hover:shadow-md">
      {hasDiscount && (
        <span className="pointer-events-none absolute start-3 top-3 z-20 rounded bg-red-500 px-1.5 py-0.5 text-xs font-semibold text-white">
          -{discountPercent}%
        </span>
      )}

      <div className="absolute end-3 top-3 z-30 flex flex-col gap-2 opacity-0 transition group-hover:opacity-100 max-md:opacity-100">
        <button
          type="button"
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          onClick={(e) => void handleWishlist(e)}
          disabled={wishLoading}
          suppressHydrationWarning
          className={`flex size-8 items-center justify-center rounded-full border bg-white shadow-sm transition disabled:opacity-60 ${
            liked
              ? "border-red-200 text-red-500"
              : "border-gray-200 text-gray-500 hover:border-red-200 hover:text-red-500"
          }`}
        >
          <svg
            className="size-4"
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
        </button>

        <Link
          href={productHref}
          prefetch={false}
          aria-label="Quick view product"
          className="flex size-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm transition hover:border-[#0aad0a] hover:text-[#0aad0a]"
          onClick={(e) => e.stopPropagation()}
        >
          <svg
            className="size-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"
            />
          </svg>
        </Link>
      </div>

      <div className="relative z-10 flex h-full flex-col">
        <Link
          href={productHref}
          prefetch={false}
          className="relative flex flex-1 flex-col"
        >
          <CardLoading />

          <div className="relative mb-3 aspect-square overflow-hidden rounded-lg bg-white">
            <Image
              src={imageCover}
              alt={title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-contain transition duration-300 group-hover:scale-105"
            />
          </div>

          <div className="flex flex-1 flex-col">
            <p className="mb-1 text-sm text-gray-400">{category.name}</p>
            <h3 className="mb-2 line-clamp-2 text-base font-semibold text-gray-900">
              {title}
            </h3>

            <div className="mb-3 flex items-center gap-1.5">
              <Stars rating={ratingsAverage} />
              <span className="text-sm text-gray-500">
                {ratingsAverage} ({ratingsQuantity})
              </span>
            </div>
          </div>
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2">
          <Link
            href={productHref}
            prefetch={false}
            className="flex min-w-0 items-center gap-2"
          >
            <span className="text-base font-bold text-gray-900">
              {hasDiscount ? priceAfterDiscount : price} EGP
            </span>
            {hasDiscount && (
              <span className="text-sm text-gray-400 line-through">
                {price} EGP
              </span>
            )}
          </Link>

          <CartQtyControl
            productId={id}
            title={title}
            price={unitPrice}
            imageCover={imageCover}
            variant="card"
          />
        </div>
      </div>
    </article>
  );
}
