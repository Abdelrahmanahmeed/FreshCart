import { Api_url } from "../api";
import type { ReviewsResponse } from "./types";

export type { Review, ReviewUser, ReviewsMetadata, ReviewsResponse } from "./types";

export async function getReviews(): Promise<ReviewsResponse> {
  const response = await fetch(`${Api_url}/reviews`, {
    method: "GET",
    cache: "no-store",
  });

  const data: ReviewsResponse = await response.json();

  if (!response.ok || data.status === "fail") {
    throw new Error(data.message || "Failed to fetch reviews");
  }

  return data;
}
