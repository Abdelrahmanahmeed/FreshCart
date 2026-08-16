"use client";

import AuthResetShell from "@/components/Auth/AuthResetShell";
import {
  RESET_CODE_VERIFIED_KEY,
  RESET_EMAIL_KEY,
} from "@/components/Auth/constants";
import { forgotPassword } from "@/Services/Auth/ForgotPassword";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaArrowLeft, FaEnvelope } from "react-icons/fa";
import { toast } from "sonner";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setError("Please enter your email address");
      return;
    }

    try {
      setIsLoading(true);
      const result = await forgotPassword(trimmed);
      sessionStorage.setItem(RESET_EMAIL_KEY, trimmed);
      sessionStorage.removeItem(RESET_CODE_VERIFIED_KEY);
      toast.success(result.message || "Reset code sent to your email");
      router.push(`/verify-reset-code?email=${encodeURIComponent(trimmed)}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthResetShell
      step={1}
      title="Forgot Password?"
      subtitle="No worries, we'll send you a reset code"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error ? (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        ) : null}

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Email Address
          </label>
          <div className="relative">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              suppressHydrationWarning
              className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 pl-11 text-sm outline-none transition focus:border-[#0aad0a] focus:ring-4 focus:ring-[#0aad0a]/10"
              placeholder="Enter your email address"
              autoComplete="email"
            />
            <FaEnvelope className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        <button
          disabled={isLoading}
          type="submit"
          suppressHydrationWarning
          className="h-12 w-full rounded-xl bg-[#0aad0a] text-base font-bold text-white shadow-lg shadow-emerald-200 transition hover:bg-[#099409] disabled:opacity-70"
        >
          {isLoading ? "Sending code..." : "Send Reset Code"}
        </button>
      </form>

      <div className="mt-6 space-y-3 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0aad0a] hover:text-[#099409]"
        >
          <FaArrowLeft className="size-3" />
          Back to Sign In
        </Link>
        <p className="text-sm text-gray-500">
          Remember your password?{" "}
          <Link href="/login" className="font-bold text-[#0aad0a]">
            Sign In
          </Link>
        </p>
      </div>
    </AuthResetShell>
  );
}
