"use client";

import SignOut from "@/components/SignOut";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  FiFileText,
  FiHeart,
  FiPackage,
  FiSettings,
  FiUser,
} from "react-icons/fi";

type UserMenuProps = {
  name: string;
  email?: string | null;
};

const menuLinks = [
  { name: "My Profile", href: "/profile", icon: FiUser },
  { name: "My Orders", href: "/orders", icon: FiPackage },
  { name: "My Wishlist", href: "/wishlist", icon: FiHeart },
  { name: "Addresses", href: "/profile/addresses", icon: FiFileText },
  { name: "Settings", href: "/profile", icon: FiSettings },
];

export default function UserMenu({ name, email }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div className="relative hidden sm:block" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`flex size-9 items-center justify-center rounded-full transition ${
          open
            ? "bg-emerald-50 text-[#0aad0a]"
            : "text-gray-600 hover:bg-emerald-50 hover:text-[#0aad0a]"
        }`}
        aria-label="Account menu"
        aria-expanded={open}
        suppressHydrationWarning
      >
        <FiUser className="size-5" />
      </button>

      {open ? (
        <div className="absolute top-full right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl">
          <div className="flex items-center gap-3 border-b border-gray-100 bg-gray-50 px-4 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#0aad0a] text-white">
              <FiUser className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-gray-900">{name}</p>
              {email ? (
                <p className="truncate text-xs text-gray-500">{email}</p>
              ) : null}
            </div>
          </div>

          <div className="py-1.5">
            {menuLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-emerald-50 hover:text-[#0aad0a]"
                >
                  <Icon className="size-4" />
                  {link.name}
                </Link>
              );
            })}
          </div>

          <div className="border-t border-gray-100 px-2 py-2">
            <SignOut variant="menu" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
