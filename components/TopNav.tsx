"use client";

import { FaGift, FaPhoneAlt, FaUser } from "react-icons/fa";
import { MdLocalShipping, MdOutlineEmail } from "react-icons/md";
import { useSession } from "next-auth/react";
import SignOut from "./SignOut";
import SigninBtn from "./SigninBtn";
import SignupBtn from "./SignupBtn";

export default function TopNav() {
  const { status, data: session } = useSession();

  return (
    <div className="w-full border-b border-gray-100 bg-[#f8faf9]">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-10 items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center text-[13px] font-medium text-[#6a7282] transition-colors hover:text-[#16A34A]">
              <MdLocalShipping className="me-2 text-base text-[#16A34A]" />
              <span>Free Shipping on Orders 500 EGP</span>
            </div>
            <div className="hidden items-center text-[13px] font-medium text-[#6a7282] transition-colors hover:text-[#16A34A] sm:flex">
              <FaGift className="me-2 text-sm text-[#16A34A]" />
              <span>New Arrivals Daily</span>
            </div>
          </div>

          <div className="flex h-full items-center">
            <a
              href="tel:+18001234567"
              className="hidden h-full items-center border-r border-gray-200 px-4 text-[13px] font-medium text-[#6a7282] transition-colors hover:text-[#16A34A] md:flex"
            >
              <FaPhoneAlt className="me-2 text-[10px]" />
              <span>+1 (800) 123-4567</span>
            </a>

            <a
              href="mailto:support@freshcart.com"
              className="hidden h-full items-center border-r border-gray-200 px-4 text-[13px] font-medium text-[#6a7282] transition-colors hover:text-[#16A34A] lg:flex"
            >
              <MdOutlineEmail className="me-2 text-base" />
              <span>support@freshcart.com</span>
            </a>

            <div className="flex h-full items-center gap-3 ps-4">
              {status === "authenticated" ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 text-[13px] font-medium text-gray-700">
                    <FaUser className="text-[12px] text-[#6a7282]" />
                    <span className="max-w-40 truncate sm:max-w-none">
                      {session?.user?.name}
                    </span>
                  </div>
                  <SignOut variant="ghost" />
                </div>
              ) : status === "loading" ? (
                <div className="h-4 w-28 animate-pulse rounded bg-gray-100" />
              ) : (
                <>
                  <SigninBtn variant="ghost" />
                  <div className="mx-1 h-4 w-px bg-gray-200" />
                  <SignupBtn />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
