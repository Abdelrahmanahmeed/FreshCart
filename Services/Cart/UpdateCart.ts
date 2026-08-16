import { Cart_Api_url } from "../api";

export async function updateCartQuantity(
  productId: string,
  count: number,
  token: string
) {
  const response = await fetch(`${Cart_Api_url}/cart/${productId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    body: JSON.stringify({ count }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update cart quantity");
  }

  return data;
}

export async function removeFromCart(productId: string, token: string) {
  const response = await fetch(`${Cart_Api_url}/cart/${productId}`, {
    method: "DELETE",
    headers: {
      token,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to remove product from cart");
  }

  return data;
}
