"use client";

import type { AssistantProductCard } from "@/lib/assistant/types";
import Image from "next/image";
import Link from "next/link";

type ChatProductCardProps = {
  product: AssistantProductCard;
  onNavigate?: () => void;
};

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, index) => {
        const filled = index + 1 <= Math.round(rating);
        return (
          <svg
            key={index}
            className={`size-3 ${filled ? "text-amber-400" : "text-gray-300"}`}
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

export default function ChatProductCard({
  product,
  onNavigate,
}: ChatProductCardProps) {
  const hasDiscount =
    typeof product.priceAfterDiscount === "number" &&
    product.priceAfterDiscount < product.price;
  const price = hasDiscount ? product.priceAfterDiscount! : product.price;

  return (
    <Link
      href={`/products/${product.id}`}
      onClick={onNavigate}
      className="flex gap-3 rounded-xl border border-gray-100 bg-white p-2.5 shadow-sm transition hover:border-[#0aad0a]/40 hover:shadow-md"
    >
      <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-gray-50">
        <Image
          src={product.imageCover || "/freshcart-logo.svg"}
          alt={product.title}
          fill
          sizes="64px"
          className="object-contain p-1"
        />
      </div>
      <div className="min-w-0 flex-1">
        {(product.categoryName || product.brandName) && (
          <p className="mb-0.5 truncate text-[11px] text-gray-400">
            {[product.brandName, product.categoryName].filter(Boolean).join(" · ")}
          </p>
        )}
        <h4 className="line-clamp-2 text-sm font-semibold text-gray-900">
          {product.title}
        </h4>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-[#0aad0a]">
            {price.toLocaleString()} EGP
          </span>
          {hasDiscount && (
            <span className="text-xs text-gray-400 line-through">
              {product.price.toLocaleString()}
            </span>
          )}
        </div>
        <div className="mt-1 flex items-center gap-1.5">
          <Stars rating={product.ratingsAverage} />
          <span className="text-[11px] text-gray-500">
            {product.ratingsAverage} ({product.ratingsQuantity})
          </span>
        </div>
      </div>
    </Link>
  );
}
