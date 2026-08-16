"use client";

import { createReview } from "@/Services/Reviews/CreateReviews";
import { getReviewsForProduct } from "@/Services/Reviews/GetReviewsForProducts";
import type { Review } from "@/Services/Reviews/types";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FiStar } from "react-icons/fi";
import { toast } from "sonner";

type ProductReviewsProps = {
  productId: string;
  ratingsAverage: number;
  ratingsQuantity: number;
};

function Stars({
  rating,
  size = "size-4",
}: {
  rating: number;
  size?: string;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, index) => {
        const filled = index + 1 <= Math.round(rating);
        return (
          <svg
            key={index}
            className={`${size} ${filled ? "text-amber-400" : "text-gray-300"}`}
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

function formatDate(value: string) {
  try {
    return new Date(value).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return value;
  }
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function ProductReviews({
  productId,
  ratingsAverage,
  ratingsQuantity,
}: ProductReviewsProps) {
  const { data: session, status } = useSession();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      const result = await getReviewsForProduct(productId);
      setReviews(result.data ?? []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load reviews"
      );
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const total = reviews.length || ratingsQuantity;
  const average =
    reviews.length > 0
      ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
      : ratingsAverage;

  const distribution = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    for (const item of reviews) {
      const star = Math.min(5, Math.max(1, Math.round(item.rating)));
      counts[5 - star] += 1;
    }
    const base = reviews.length || 1;
    return [5, 4, 3, 2, 1].map((star, index) => ({
      star,
      count: counts[index],
      percent: Math.round((counts[index] / base) * 100),
    }));
  }, [reviews]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status !== "authenticated" || !session?.accessToken) {
      toast.error("Please sign in to write a review");
      return;
    }
    if (!reviewText.trim()) {
      toast.error("Please write your review");
      return;
    }

    try {
      setSubmitting(true);
      await createReview(
        productId,
        { review: reviewText.trim(), rating },
        session.accessToken
      );
      toast.success("Review submitted");
      setReviewText("");
      setRating(5);
      setShowForm(false);
      await loadReviews();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to submit review"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-8 md:grid-cols-[220px_1fr] md:items-center">
        <div className="text-center md:text-start">
          <p className="text-5xl font-bold text-gray-900">
            {average.toFixed(1)}
          </p>
          <div className="mt-2 flex justify-center md:justify-start">
            <Stars rating={average} size="size-5" />
          </div>
          <p className="mt-2 text-sm text-gray-500">
            Based on {total} review{total === 1 ? "" : "s"}
          </p>
        </div>

        <div className="space-y-2">
          {distribution.map(({ star, percent }) => (
            <div key={star} className="flex items-center gap-3 text-sm">
              <span className="w-12 shrink-0 text-gray-600">{star} star</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <span className="w-10 shrink-0 text-end text-gray-500">
                {percent}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-6">
        <h3 className="text-base font-bold text-gray-900">Customer Reviews</h3>
        {status === "authenticated" ? (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="text-sm font-semibold text-[#0aad0a] transition hover:underline"
          >
            {showForm ? "Cancel" : "Write a Review"}
          </button>
        ) : (
          <Link
            href="/login"
            className="text-sm font-semibold text-[#0aad0a] transition hover:underline"
          >
            Sign in to write a review
          </Link>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-4 rounded-xl border border-gray-100 bg-gray-50 p-4"
        >
          <div>
            <p className="mb-2 text-sm font-medium text-gray-700">Your rating</p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`${value} stars`}
                  onClick={() => setRating(value)}
                  className="p-0.5"
                >
                  <svg
                    className={`size-7 ${
                      value <= rating ? "text-amber-400" : "text-gray-300"
                    }`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="review-text"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Your review
            </label>
            <textarea
              id="review-text"
              rows={4}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share your experience with this product..."
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#0aad0a] focus:ring-2 focus:ring-[#0aad0a]/20"
              suppressHydrationWarning
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#0aad0a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#099409] disabled:opacity-60"
            suppressHydrationWarning
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-xl border border-gray-100 p-4"
            >
              <div className="mb-3 flex items-center gap-3">
                <div className="size-10 rounded-full bg-gray-100" />
                <div className="space-y-2">
                  <div className="h-3 w-28 rounded bg-gray-100" />
                  <div className="h-3 w-20 rounded bg-gray-100" />
                </div>
              </div>
              <div className="h-3 w-full rounded bg-gray-100" />
              <div className="mt-2 h-3 w-2/3 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 px-6 py-14 text-center">
          <FiStar className="mb-3 size-12 text-gray-300" />
          <p className="text-sm text-gray-500">
            Customer reviews will be displayed here.
          </p>
          {status === "authenticated" && !showForm && (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="mt-3 text-sm font-semibold text-[#0aad0a] hover:underline"
            >
              Write a Review
            </button>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-gray-100">
          {reviews.map((item) => (
            <li key={item._id} className="py-5 first:pt-0 last:pb-0">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-sm font-semibold text-[#0aad0a]">
                  {initials(item.user?.name || "U")}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-gray-900">
                      {item.user?.name || "Customer"}
                    </p>
                    <time className="text-xs text-gray-400">
                      {formatDate(item.createdAt)}
                    </time>
                  </div>
                  <div className="mt-1">
                    <Stars rating={item.rating} />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">
                    {item.review}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
