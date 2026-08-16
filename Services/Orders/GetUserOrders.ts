import { Api_url } from "../api";
import type { Order, OrdersListResponse } from "./types";

export async function getUserOrders(
  userId: string,
  token: string
): Promise<Order[]> {
  const response = await fetch(`${Api_url}/orders/user/${userId}`, {
    method: "GET",
    headers: {
      token,
    },
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch user orders");
  }

  if (Array.isArray(data)) {
    return data;
  }

  return (data as OrdersListResponse).data ?? [];
}
