import { Cart_Api_url } from "../api";

export interface ClearCartResponse {
  message: string;
}

export async function clearCartApi(token: string): Promise<ClearCartResponse> {
  const response = await fetch(`${Cart_Api_url}/cart`, {
    method: "DELETE",
    headers: {
      token,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to clear cart");
  }

  return data;
}
