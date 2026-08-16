import { Api_url } from "../api";
import type { SingleReviewResponse } from "./types";

export type { Review, SingleReviewResponse } from "./types";

export type CreateReviewPayload = {
  review: string;
  rating: number;
};

export async function createReview(
  productId: string,
  payload: CreateReviewPayload,
  token: string
): Promise<SingleReviewResponse> {
  const response = await fetch(`${Api_url}/products/${productId}/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    body: JSON.stringify(payload),
  });

  const data: SingleReviewResponse = await response.json();

  if (!response.ok || data.status === "fail") {
    throw new Error(data.message || "Failed to create review");
  }

  return data;
}
