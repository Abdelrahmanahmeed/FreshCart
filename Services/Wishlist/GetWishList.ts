import { Api_url } from "../api";
import type { Product } from "../Prodcuts/GetAllProducts";

export type GetWishlistResponse = {
  status: string;
  count: number;
  data: Product[];
  message?: string;
};

export async function getWishlist(
  token: string
): Promise<GetWishlistResponse> {
  const response = await fetch(`${Api_url}/wishlist`, {
    method: "GET",
    headers: {
      token,
    },
    cache: "no-store",
  });

  const data: GetWishlistResponse = await response.json();

  if (!response.ok || data.status === "fail") {
    throw new Error(data.message || "Failed to fetch wishlist");
  }

  return data;
}
