"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import { FiLogOut } from "react-icons/fi";
import { clearWishlistOnLogout } from "@/lib/wishlist";

type SignOutProps = {
  variant?: "ghost" | "solid" | "nav" | "menu";
};

export default function SignOut({ variant = "ghost" }: SignOutProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      clearWishlistOnLogout();
      toast.success("Logged out successfully");
      await signOut({ callbackUrl: "/" });
    } catch {
      toast.error("Failed to log out");
      setLoading(false);
      setOpen(false);
    }
  };

  const buttonClass =
    variant === "menu"
      ? "flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
      : variant === "nav"
        ? "inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3.5 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        : variant === "solid"
          ? "rounded-full bg-red-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-700"
          : "inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6a7282] transition-colors hover:text-[#16A34A]";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={buttonClass}
        suppressHydrationWarning
      >
        <FiLogOut className="size-3.5" />
        Sign Out
      </button>

      {open ? (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close dialog"
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity"
            onClick={() => !loading && setOpen(false)}
          />

          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl duration-200 animate-in fade-in zoom-in-95">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <FiLogOut className="size-5" />
            </div>

            <h3 className="text-center text-lg font-bold text-gray-900">
              Are you sure you want to log out?
            </h3>
            <p className="mt-2 text-center text-sm text-gray-500">
              You will need to sign in again to access your account.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => setOpen(false)}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleLogout()}
                className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {loading ? "Logging out..." : "Yes, Sign Out"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
