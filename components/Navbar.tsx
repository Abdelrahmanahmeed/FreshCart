"use client";

import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import SignOut from "./SignOut";
import UserMenu from "./UserMenu";
import { getGuestCartCount } from "@/lib/guestCart";
import {
  clearWishlistOnLogout,
  enableWishlistWrites,
  getWishlistCount,
  setWishlistIds,
} from "@/lib/wishlist";
import { getWishlist } from "@/Services/Wishlist/GetWishList";
import {
  FiChevronDown,
  FiFileText,
  FiHeart,
  FiHeadphones,
  FiMenu,
  FiPackage,
  FiSearch,
  FiSettings,
  FiShoppingCart,
  FiUser,
  FiX,
} from "react-icons/fi";

type CategoryItem = {
  _id: string;
  name: string;
};

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/products" },
  { name: "Brands", href: "/brands" },
];

const preferredCategoryNames = [
  "Electronics",
  "Women's Fashion",
  "Men's Fashion",
  "Beauty & Health",
];

export default function Navbar() {
  const { status, data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const skipLiveSearch = useRef(false);
  const prevAuthStatus = useRef(status);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartBump, setCartBump] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const userName = session?.user?.name || "User";
  const userEmail = session?.user?.email || "";

  useEffect(() => {
    function syncCartCount() {
      setCartCount((prev) => {
        const next = getGuestCartCount();
        if (next !== prev) {
          setCartBump(true);
          window.setTimeout(() => setCartBump(false), 280);
        }
        return next;
      });
    }

    function syncWishlistCount() {
      // Wishlist badge is account-only — never show guest/local leftovers
      if (prevAuthStatus.current !== "authenticated") {
        setWishlistCount(0);
        return;
      }
      setWishlistCount(getWishlistCount());
    }

    syncCartCount();
    syncWishlistCount();
    window.addEventListener("cart-updated", syncCartCount);
    window.addEventListener("cart-count-updated", syncCartCount);
    window.addEventListener("storage", syncCartCount);
    window.addEventListener("wishlist-updated", syncWishlistCount);
    window.addEventListener("storage", syncWishlistCount);

    return () => {
      window.removeEventListener("cart-updated", syncCartCount);
      window.removeEventListener("cart-count-updated", syncCartCount);
      window.removeEventListener("storage", syncCartCount);
      window.removeEventListener("wishlist-updated", syncWishlistCount);
      window.removeEventListener("storage", syncWishlistCount);
    };
  }, []);

  useEffect(() => {
    // Wipe any leftover guest/local wishlist as soon as we know user is logged out
    if (status === "unauthenticated") {
      clearWishlistOnLogout();
      setWishlistCount(0);
    }

    if (status === "authenticated") {
      enableWishlistWrites();
      setWishlistCount(getWishlistCount());
    }

    prevAuthStatus.current = status;
  }, [status]);

  useEffect(() => {
    if (status !== "authenticated" || !session?.accessToken) return;

    let cancelled = false;
    const token = session.accessToken;
    enableWishlistWrites();

    async function syncServerWishlist() {
      try {
        const result = await getWishlist(token);
        if (cancelled || prevAuthStatus.current !== "authenticated") return;
        const ids = (result.data ?? []).map((item) => item._id || item.id);
        setWishlistIds(ids);
      } catch {
        // keep local cache if wishlist sync fails
      }
    }

    void syncServerWishlist();
    return () => {
      cancelled = true;
    };
  }, [status, session?.accessToken]);

  useEffect(() => {
    skipLiveSearch.current = true;
    setQuery(searchParams.get("q") ?? searchParams.get("search") ?? "");
  }, [searchParams]);

  function buildSearchUrl(keyword: string) {
    const trimmed = keyword.trim();
    return trimmed
      ? `/search?q=${encodeURIComponent(trimmed)}`
      : "/search";
  }

  function applySearch(keyword: string, immediate = false) {
    const url = buildSearchUrl(keyword);
    const trimmed = keyword.trim();

    if (pathname === "/search") {
      window.history.replaceState(null, "", url);
      window.dispatchEvent(new CustomEvent("live-search", { detail: trimmed }));
      return;
    }

    if (!trimmed && !immediate) return;
    router.replace(url);
  }

  useEffect(() => {
    if (skipLiveSearch.current) {
      skipLiveSearch.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      applySearch(query);
    }, 250);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- live search on query only
  }, [query]);

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    applySearch(query, true);
    setMobileOpen(false);
  }

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const response = await fetch(
          "https://ecommerce.routemisr.com/api/v1/categories"
        );
        const data = await response.json();
        if (!cancelled) {
          setCategories((data.data as CategoryItem[]) ?? []);
        }
      } catch {
        if (!cancelled) setCategories([]);
      }
    }

    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  const dropdownCategories = preferredCategoryNames
    .map((name) => categories.find((category) => category.name === name))
    .filter((category): category is CategoryItem => Boolean(category));

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center gap-4 lg:h-18 lg:gap-6">
          <Link href="/" className="shrink-0">
            <Image
              src="/freshcart-logo.svg"
              alt="FreshCart"
              width={140}
              height={40}
              className="h-9 w-auto sm:h-10"
              priority
            />
          </Link>

          <form
            className="relative hidden min-w-0 flex-1 md:block"
            onSubmit={handleSearch}
          >
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for products, brands and more..."
              className="h-11 w-full rounded-full border border-gray-200 bg-gray-50 py-2 pr-14 pl-5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#0aad0a] focus:bg-white focus:ring-2 focus:ring-[#0aad0a]/15"
              suppressHydrationWarning
            />
            <button
              type="submit"
              className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#0aad0a] text-white transition hover:bg-[#099409]"
              aria-label="Search"
              suppressHydrationWarning
            >
              <FiSearch className="size-4" />
            </button>
          </form>

          <nav className="hidden items-center gap-5 lg:flex xl:gap-6">
            {navLinks.slice(0, 2).map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-gray-700 transition hover:text-[#0aad0a]"
              >
                {link.name}
              </Link>
            ))}

            <div className="group relative">
              <Link
                href="/categories"
                className="flex items-center gap-1 text-sm font-medium text-gray-700 transition group-hover:text-[#0aad0a]"
              >
                Categories
                <FiChevronDown className="size-3.5 text-gray-400 transition group-hover:rotate-180 group-hover:text-[#0aad0a]" />
              </Link>

              <div className="invisible absolute top-full left-1/2 z-50 w-52 -translate-x-1/2 pt-3 opacity-0 transition group-hover:visible group-hover:opacity-100">
                <div className="rounded-xl border border-gray-100 bg-white py-2 shadow-lg">
                  <Link
                    href="/categories"
                    className="block px-4 py-2.5 text-sm text-gray-700 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                  >
                    All Categories
                  </Link>
                  {dropdownCategories.map((category) => (
                    <Link
                      key={category._id}
                      href={`/categories/${category._id}`}
                      className="block px-4 py-2.5 text-sm text-gray-700 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {navLinks.slice(2).map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-gray-700 transition hover:text-[#0aad0a]"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-3 sm:gap-4">
            <div className="hidden items-center gap-2 xl:flex">
              <span className="flex size-10 items-center justify-center rounded-full bg-emerald-50 text-[#0aad0a]">
                <FiHeadphones className="size-5" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-gray-900">Support</p>
                <p className="text-xs text-gray-500">24/7 Help</p>
              </div>
            </div>

            <Link
              href="/wishlist"
              className="relative hidden text-gray-600 transition hover:text-[#0aad0a] sm:block"
              aria-label={`Wishlist${wishlistCount > 0 ? `, ${wishlistCount} items` : ""}`}
            >
              <FiHeart className="size-5" />
              {wishlistCount > 0 ? (
                <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-sm">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              ) : null}
            </Link>

            <Link
              href="/cart"
              className={`relative text-gray-600 transition hover:text-[#0aad0a] ${
                cartBump ? "animate-[cart-bump_0.28s_ease-out]" : ""
              }`}
              aria-label={`Cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
            >
              <FiShoppingCart className="size-5" />
              {cartCount > 0 ? (
                <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0aad0a] px-1 text-[10px] font-bold text-white shadow-sm">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </Link>

            {status === "loading" ? (
              <div className="hidden size-9 animate-pulse rounded-full bg-gray-100 sm:block" />
            ) : status === "authenticated" ? (
              <UserMenu name={userName} email={userEmail} />
            ) : (
              <Link
                href="/login"
                className="hidden items-center gap-2 rounded-lg bg-[#0aad0a] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-[#099409] sm:inline-flex"
              >
                <FiUser className="size-4" />
                Sign In
              </Link>
            )}

            <button
              type="button"
              className="text-gray-700 lg:hidden"
              aria-label="Toggle menu"
              onClick={() => setMobileOpen((open) => !open)}
              suppressHydrationWarning
            >
              {mobileOpen ? (
                <FiX className="size-6" />
              ) : (
                <FiMenu className="size-6" />
              )}
            </button>
          </div>
        </div>

        <form className="relative pb-3 md:hidden" onSubmit={handleSearch}>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="h-10 w-full rounded-full border border-gray-200 bg-gray-50 py-2 pr-12 pl-4 text-sm outline-none focus:border-[#0aad0a] focus:ring-2 focus:ring-[#0aad0a]/15"
            suppressHydrationWarning
          />
          <button
            type="submit"
            className="absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-[#0aad0a] text-white"
            aria-label="Search"
            suppressHydrationWarning
          >
            <FiSearch className="size-3.5" />
          </button>
        </form>

        {mobileOpen ? (
          <nav className="border-t border-gray-100 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.slice(0, 2).map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.name}
                </Link>
              ))}

              <div>
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                  onClick={() => setMobileCategoriesOpen((open) => !open)}
                >
                  Categories
                  <FiChevronDown
                    className={`size-4 transition ${mobileCategoriesOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {mobileCategoriesOpen ? (
                  <div className="ml-2 space-y-1 border-l border-gray-100 py-1 pl-3">
                    <Link
                      href="/categories"
                      className="block rounded-lg px-3 py-2 text-sm text-gray-600 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                      onClick={() => setMobileOpen(false)}
                    >
                      All Categories
                    </Link>
                    {dropdownCategories.map((category) => (
                      <Link
                        key={category._id}
                        href={`/categories/${category._id}`}
                        className="block rounded-lg px-3 py-2 text-sm text-gray-600 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                        onClick={() => setMobileOpen(false)}
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>

              {navLinks.slice(2).map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.name}
                </Link>
              ))}

              {status === "authenticated" ? (
                <div className="mt-2 space-y-1 px-1">
                  <div className="mb-2 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5">
                    <span className="flex size-8 items-center justify-center rounded-full bg-[#0aad0a] text-white">
                      <FiUser className="size-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-800">
                        {userName}
                      </p>
                      {userEmail ? (
                        <p className="truncate text-xs text-gray-500">
                          {userEmail}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                    onClick={() => setMobileOpen(false)}
                  >
                    <FiUser className="size-4" />
                    My Profile
                  </Link>
                  <Link
                    href="/orders"
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                    onClick={() => setMobileOpen(false)}
                  >
                    <FiPackage className="size-4" />
                    My Orders
                  </Link>
                  <Link
                    href="/wishlist"
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                    onClick={() => setMobileOpen(false)}
                  >
                    <FiHeart className="size-4" />
                    My Wishlist
                  </Link>
                  <Link
                    href="/profile/addresses"
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                    onClick={() => setMobileOpen(false)}
                  >
                    <FiFileText className="size-4" />
                    Addresses
                  </Link>
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                    onClick={() => setMobileOpen(false)}
                  >
                    <FiSettings className="size-4" />
                    Settings
                  </Link>
                  <div className="pt-1">
                    <SignOut variant="menu" />
                  </div>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0aad0a] px-3 py-2.5 text-sm font-semibold text-white"
                  onClick={() => setMobileOpen(false)}
                >
                  <FiUser className="size-4" />
                  Sign In
                </Link>
              )}
            </div>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
