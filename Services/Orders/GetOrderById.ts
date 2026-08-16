import { Api_url } from "../api";
import type { Order, OrderResponse } from "./types";

export async function getOrderById(
  orderId: string,
  token: string
): Promise<Order> {
  const response = await fetch(`${Api_url}/orders/${orderId}`, {
    method: "GET",
    headers: {
      token,
    },
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch order");
  }

  if (data?.data) {
    return (data as OrderResponse).data;
  }

  return data as Order;
}
