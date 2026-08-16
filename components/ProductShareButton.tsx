"use client";

import { toast } from "sonner";

type ProductShareButtonProps = {
  title: string;
};

export default function ProductShareButton({ title }: ProductShareButtonProps) {
  async function handleShare() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      // cancelled
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleShare()}
      className="flex size-9 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition hover:text-[#0aad0a]"
      aria-label="Share product"
      suppressHydrationWarning
    >
      <svg
        className="size-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.172.16.0.3.283 1.093s-.103.746-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z"
        />
      </svg>
    </button>
  );
}
