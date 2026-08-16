import { Api_url } from "../api";
import type { SingleReviewResponse } from "./types";

export type { Review, SingleReviewResponse } from "./types";

export type UpdateReviewPayload = {
  review: string;
  rating: number;
};

/** PUT /api/v1/reviews/:reviewId — owner only */
export async function updateReview(
  reviewId: string,
  payload: UpdateReviewPayload,
  token: string
): Promise<SingleReviewResponse> {
  const response = await fetch(`${Api_url}/reviews/${reviewId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    body: JSON.stringify(payload),
  });

  const data: SingleReviewResponse = await response.json();

  if (!response.ok || data.status === "fail") {
    throw new Error(data.message || "Failed to update review");
  }

  return data;
}
