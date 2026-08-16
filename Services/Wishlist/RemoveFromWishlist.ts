import { Api_url } from "../api";

export type RemoveFromWishlistResponse = {
  status?: string;
  message?: string;
  data?: string[];
};

export async function removeFromWishlist(
  productId: string,
  token: string
): Promise<RemoveFromWishlistResponse> {
  const response = await fetch(`${Api_url}/wishlist/${productId}`, {
    method: "DELETE",
    headers: {
      token,
    },
  });

  const data: RemoveFromWishlistResponse = await response.json();

  if (!response.ok || data.status === "fail") {
    throw new Error(data.message || "Failed to remove from wishlist");
  }

  return data;
}
