import { Api_url } from "../api";
import type { ShippingAddress } from "./CreateCashOrder";

export type CheckoutSessionResponse = {
  status: string;
  message?: string;
  session?: {
    url?: string;
    id?: string;
  };
};

export async function createCheckoutSession(
  cartId: string,
  token: string,
  shippingAddress: ShippingAddress,
  returnUrl: string
): Promise<CheckoutSessionResponse> {
  const response = await fetch(
    `${Api_url}/orders/checkout-session/${cartId}?url=${encodeURIComponent(returnUrl)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        token,
      },
      body: JSON.stringify({ shippingAddress }),
    }
  );

  const data: CheckoutSessionResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create checkout session");
  }

  return data;
}
