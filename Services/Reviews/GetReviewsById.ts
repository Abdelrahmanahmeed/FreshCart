import { Api_url } from "../api";
import type { SingleReviewResponse } from "./types";

export type { Review, SingleReviewResponse } from "./types";

/** GET /api/v1/reviews/:reviewId */
export async function getReviewById(
  reviewId: string
): Promise<SingleReviewResponse> {
  const response = await fetch(`${Api_url}/reviews/${reviewId}`, {
    method: "GET",
    cache: "no-store",
  });

  const data: SingleReviewResponse = await response.json();

  if (!response.ok || data.status === "fail") {
    throw new Error(data.message || "Failed to fetch review");
  }

  return data;
}
