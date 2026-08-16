"use server";

import { authOptions } from "@/lib/auth";
import { addToCart } from "@/Services/Cart/AddToCart";
import { getServerSession } from "next-auth";

export async function addToCartAction(productId: string) {
  const session = await getServerSession(authOptions);

  if (!session?.accessToken) {
    return {
      ok: false as const,
      message: "Please sign in first",
      needsAuth: true as const,
    };
  }

  try {
    const data = await addToCart(productId, session.accessToken);
    return {
      ok: true as const,
      message: "Product added to cart",
      numOfCartItems: data.numOfCartItems,
    };
  } catch (error) {
    return {
      ok: false as const,
      message:
        error instanceof Error
          ? error.message
          : "Failed to add product to cart",
      needsAuth: false as const,
    };
  }
}
