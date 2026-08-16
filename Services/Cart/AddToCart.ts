import { Cart_Api_url } from "../api";

export interface AddToCartResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  cartId?: string;
  data: {
    _id: string;
    cartOwner: string;
    products: {
      product: string | {
        _id: string;
        title?: string;
        imageCover?: string;
        price?: number;
      };
      count: number;
      price: number;
      _id: string;
    }[];
    totalCartPrice: number;
  };
}

export async function addToCart(
  productId: string,
  token: string
): Promise<AddToCartResponse> {
  const response = await fetch(`${Cart_Api_url}/cart`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    body: JSON.stringify({ productId }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to add product to cart");
  }

  return data;
}
