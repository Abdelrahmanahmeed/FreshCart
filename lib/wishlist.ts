const WISHLIST_KEY = "freshcart-wishlist";

/** Blocks localStorage writes after logout so late API responses can't restore the badge. */
let wishlistWritesBlocked = false;

export function getWishlistIds(): string[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function getWishlistCount(): number {
  return getWishlistIds().length;
}

export function setWishlistIds(ids: string[]) {
  if (typeof window === "undefined") return;
  if (wishlistWritesBlocked) return;

  const unique = Array.from(new Set(ids.map(String)));
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(unique));
  window.dispatchEvent(new Event("wishlist-updated"));
}

export function isInWishlist(productId: string): boolean {
  return getWishlistIds().includes(productId);
}

export function toggleWishlist(productId: string): boolean {
  if (wishlistWritesBlocked) return false;

  const ids = getWishlistIds();
  const exists = ids.includes(productId);
  const next = exists
    ? ids.filter((id) => id !== productId)
    : [...ids, productId];

  setWishlistIds(next);
  return !exists;
}

export function removeWishlistId(productId: string) {
  setWishlistIds(getWishlistIds().filter((id) => id !== productId));
}

export function addWishlistId(productId: string) {
  const ids = getWishlistIds();
  if (!ids.includes(productId)) {
    setWishlistIds([...ids, productId]);
  }
}

export function clearWishlist() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(WISHLIST_KEY);
  window.dispatchEvent(new Event("wishlist-updated"));
}

/** Call on Sign Out — clears cache and ignores late server sync writes. */
export function clearWishlistOnLogout() {
  wishlistWritesBlocked = true;
  clearWishlist();
}

/** Call when the user is authenticated again so wishlist can sync. */
export function enableWishlistWrites() {
  wishlistWritesBlocked = false;
}
