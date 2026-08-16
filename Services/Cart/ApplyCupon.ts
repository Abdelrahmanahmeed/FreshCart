import { Cart_Api_url } from "../api";

export interface ApplyCouponResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  data: {
    _id: string;
    cartOwner: string;
    products: {
      product: string | { _id: string };
      count: number;
      price: number;
      _id: string;
    }[];
    totalCartPrice: number;
    totalAfterDiscount?: number;
  };
}

export async function applyCouponApi(
  couponCode: string,
  token: string
): Promise<ApplyCouponResponse> {
  const response = await fetch(`${Cart_Api_url}/cart/applyCoupon`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    body: JSON.stringify({ coupon: couponCode.trim() }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to apply coupon");
  }

  return data;
}
