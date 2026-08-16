"use client";

import dynamic from "next/dynamic";

const ShoppingAssistant = dynamic(
  () => import("@/components/Assistant/ShoppingAssistant"),
  { ssr: false }
);

export default function ShoppingAssistantLazy() {
  return <ShoppingAssistant />;
}
