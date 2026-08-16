"use client";

import AuthResetShell from "@/components/Auth/AuthResetShell";
import {
  RESET_CODE_VERIFIED_KEY,
  RESET_EMAIL_KEY,
} from "@/components/Auth/constants";
import { verifyResetCode } from "@/Services/Auth/VerifyResetCode";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FaArrowLeft, FaKey } from "react-icons/fa";
import { toast } from "sonner";

export default function VerifyResetCodeForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fromQuery = searchParams.get("email") || "";
    const fromStorage = sessionStorage.getItem(RESET_EMAIL_KEY) || "";
    const value = fromQuery || fromStorage;
    setEmail(value);
    if (value) sessionStorage.setItem(RESET_EMAIL_KEY, value);
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const resetCode = code.trim();
    if (!resetCode) {
      setError("Please enter the reset code");
      return;
    }

    try {
      setIsLoading(true);
      await verifyResetCode(resetCode);

      if (email) sessionStorage.setItem(RESET_EMAIL_KEY, email);
      sessionStorage.setItem(RESET_CODE_VERIFIED_KEY, "1");

      toast.success("Code verified successfully");
      router.push(
        `/reset-password${email ? `?email=${encodeURIComponent(email)}` : ""}`
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Invalid or expired code";
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthResetShell
      step={2}
      title="Verify Reset Code"
      subtitle={
        email
          ? `Enter the code sent to ${email}`
          : "Enter the reset code from your email"
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error ? (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        ) : null}

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Reset Code
          </label>
          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\s/g, ""))}
              suppressHydrationWarning
              className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 pl-11 text-center text-lg tracking-[0.35em] outline-none transition focus:border-[#0aad0a] focus:ring-4 focus:ring-[#0aad0a]/10"
              placeholder="••••••"
              autoComplete="one-time-code"
            />
            <FaKey className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        <button
          disabled={isLoading}
          type="submit"
          suppressHydrationWarning
          className="h-12 w-full rounded-xl bg-[#0aad0a] text-base font-bold text-white shadow-lg shadow-emerald-200 transition hover:bg-[#099409] disabled:opacity-70"
        >
          {isLoading ? "Verifying..." : "Verify Code"}
        </button>
      </form>

      <div className="mt-6 space-y-3 text-center">
        <p className="text-sm text-gray-500">
          Didn&apos;t get the code?{" "}
          <Link
            href="/forget-password"
            className="font-bold text-[#0aad0a] hover:text-[#099409]"
          >
            Resend
          </Link>
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0aad0a] hover:text-[#099409]"
        >
          <FaArrowLeft className="size-3" />
          Back to Sign In
        </Link>
      </div>
    </AuthResetShell>
  );
}
