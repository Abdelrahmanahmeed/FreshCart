export type GuestCartItem = {
  productId: string;
  count: number;
  title?: string;
  price?: number;
  imageCover?: string;
};

const GUEST_CART_KEY = "freshcart-guest-cart";

function saveGuestCart(cart: GuestCartItem[], options?: { silent?: boolean }) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
  if (!options?.silent) {
    window.dispatchEvent(new Event("cart-updated"));
  }
}

export function getGuestCart(): GuestCartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getGuestCartCount(): number {
  return getGuestCart().reduce((sum, item) => sum + item.count, 0);
}

export function getGuestProductCount(productId: string): number {
  return (
    getGuestCart().find((item) => item.productId === productId)?.count ?? 0
  );
}

export function addToGuestCart(item: {
  productId: string;
  count?: number;
  title?: string;
  price?: number;
  imageCover?: string;
}): GuestCartItem[] {
  const count = item.count ?? 1;
  const cart = getGuestCart();
  const existing = cart.find((entry) => entry.productId === item.productId);

  if (existing) {
    existing.count += count;
    if (item.title) existing.title = item.title;
    if (typeof item.price === "number") existing.price = item.price;
    if (item.imageCover) existing.imageCover = item.imageCover;
  } else {
    cart.push({
      productId: item.productId,
      count,
      title: item.title,
      price: item.price,
      imageCover: item.imageCover,
    });
  }

  saveGuestCart(cart);
  return cart;
}

export function setGuestProductCount(
  productId: string,
  count: number,
  meta?: {
    title?: string;
    price?: number;
    imageCover?: string;
  },
  options?: { silent?: boolean }
): number {
  const cart = getGuestCart();
  const existingIndex = cart.findIndex((entry) => entry.productId === productId);

  if (count <= 0) {
    if (existingIndex >= 0) {
      cart.splice(existingIndex, 1);
      saveGuestCart(cart, options);
    }
    return 0;
  }

  if (existingIndex >= 0) {
    cart[existingIndex].count = count;
    if (meta?.title) cart[existingIndex].title = meta.title;
    if (typeof meta?.price === "number") cart[existingIndex].price = meta.price;
    if (meta?.imageCover) cart[existingIndex].imageCover = meta.imageCover;
  } else {
    cart.push({
      productId,
      count,
      title: meta?.title,
      price: meta?.price,
      imageCover: meta?.imageCover,
    });
  }

  saveGuestCart(cart, options);
  return count;
}

export function replaceGuestCart(
  items: GuestCartItem[],
  options?: { silent?: boolean }
) {
  saveGuestCart(items, options);
}
