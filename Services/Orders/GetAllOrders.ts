import { Api_url } from "../api";
import type { Order, OrdersListResponse } from "./types";

export async function getAllOrders(token: string): Promise<Order[]> {
  const response = await fetch(`${Api_url}/orders`, {
    method: "GET",
    headers: {
      token,
    },
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch orders");
  }

  if (Array.isArray(data)) {
    return data;
  }

  return (data as OrdersListResponse).data ?? [];
}
