"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function SignupBtn() {
  return (
    <Link
      href="/register"
      className={cn(
        buttonVariants({ size: "sm" }),
        "h-7 bg-[#16A34A] px-3 text-[13px] font-semibold text-white hover:bg-[#15803d]"
      )}
    >
      Sign Up
    </Link>
  );
}
