import { Cart_Api_url } from "../api";

export type ShippingAddress = {
  details: string;
  phone: string;
  city: string;
  postalCode: string;
};

export type CreateCashOrderResponse = {
  status: string;
  message?: string;
  data?: {
    _id?: string;
    id?: string;
  };
};

export async function createCashOrder(
  cartId: string,
  token: string,
  shippingAddress: ShippingAddress
): Promise<CreateCashOrderResponse> {
  const response = await fetch(`${Cart_Api_url}/orders/${cartId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    body: JSON.stringify({ shippingAddress }),
  });

  const data: CreateCashOrderResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to place cash order");
  }

  return data;
}
