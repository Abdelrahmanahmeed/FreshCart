import { Cart_Api_url } from "../api";

export interface CartResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  cartId?: string;
  data: CartData;
}

export interface CartData {
  _id: string;
  cartOwner: string;
  products: CartItem[];
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
  totalCartPrice: number;
  totalAfterDiscount?: number;
}

export interface CartItem {
  count: number;
  _id: string;
  product: CartProduct;
  price: number;
}

export interface CartProduct {
  _id: string;
  id?: string;
  title: string;
  slug?: string;
  quantity?: number;
  imageCover: string;
  ratingsAverage?: number;
  subcategory?: Subcategory[];
  category?: Category;
  brand?: Brand;
}

export interface Subcategory {
  _id: string;
  name: string;
  slug: string;
  category: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export async function getUserCart(token: string): Promise<CartResponse> {
  const response = await fetch(`${Cart_Api_url}/cart`, {
    method: "GET",
    headers: {
      token,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch cart");
  }

  return data;
}
