import { Api_url } from "../api";

export type DeleteReviewResponse = {
  status?: string;
  message?: string;
};

/** DELETE /api/v1/reviews/:reviewId — owner/admin */
export async function deleteReview(
  reviewId: string,
  token: string
): Promise<DeleteReviewResponse> {
  const response = await fetch(`${Api_url}/reviews/${reviewId}`, {
    method: "DELETE",
    headers: {
      token,
    },
  });

  const data: DeleteReviewResponse = await response.json();

  if (!response.ok || data.status === "fail") {
    throw new Error(data.message || "Failed to delete review");
  }

  return data;
}
