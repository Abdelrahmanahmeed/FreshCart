import { Api_url } from "../api";

export type AddToWishlistResponse = {
  status?: string;
  message?: string;
  data?: string[];
};

export async function addToWishlist(
  productId: string,
  token: string
): Promise<AddToWishlistResponse> {
  const response = await fetch(`${Api_url}/wishlist`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    body: JSON.stringify({ productId }),
  });

  const data: AddToWishlistResponse = await response.json();

  if (!response.ok || data.status === "fail") {
    throw new Error(data.message || "Failed to add to wishlist");
  }

  return data;
}
