import { Api_url } from "../api";
import type { ReviewsResponse } from "./types";

export type { Review, ReviewUser, ReviewsResponse } from "./types";

/** GET /api/v1/products/:productId/reviews */
export async function getReviewsForProduct(
  productId: string
): Promise<ReviewsResponse> {
  const response = await fetch(`${Api_url}/products/${productId}/reviews`, {
    method: "GET",
    cache: "no-store",
  });

  const data: ReviewsResponse = await response.json();

  if (!response.ok || data.status === "fail") {
    throw new Error(data.message || "Failed to fetch product reviews");
  }

  return data;
}
