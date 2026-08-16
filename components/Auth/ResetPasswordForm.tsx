"use client";

import AuthResetShell from "@/components/Auth/AuthResetShell";
import {
  RESET_CODE_VERIFIED_KEY,
  RESET_EMAIL_KEY,
} from "@/components/Auth/constants";
import { resetPassword } from "@/Services/Auth/ResetPassword";
import {
  getPasswordStrength,
  resetPasswordSchema,
  type ResetPasswordFormData,
} from "@/schemas/reset-password.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  FaArrowLeft,
  FaCheck,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaTimes,
} from "react-icons/fa";
import { toast } from "sonner";

const defaultValues: ResetPasswordFormData = {
  newPassword: "",
  confirmPassword: "",
};

const rules = [
  { id: "length", label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { id: "lower", label: "One lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { id: "upper", label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { id: "number", label: "One number", test: (v: string) => /\d/.test(v) },
  {
    id: "special",
    label: "One special character",
    test: (v: string) => /[^A-Za-z0-9]/.test(v),
  },
];

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [ready, setReady] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    defaultValues,
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange",
  });

  const passwordValue = watch("newPassword") || "";
  const strength = getPasswordStrength(passwordValue);

  useEffect(() => {
    const fromQuery = searchParams.get("email") || "";
    const fromStorage = sessionStorage.getItem(RESET_EMAIL_KEY) || "";
    const verified = sessionStorage.getItem(RESET_CODE_VERIFIED_KEY) === "1";
    const value = fromQuery || fromStorage;

    if (!value || !verified) {
      toast.error("Please verify your reset code first");
      router.replace("/forget-password");
      return;
    }

    setEmail(value);
    setReady(true);
  }, [router, searchParams]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    setServerError("");

    try {
      await resetPassword(email, data.newPassword);
      sessionStorage.removeItem(RESET_EMAIL_KEY);
      sessionStorage.removeItem(RESET_CODE_VERIFIED_KEY);
      toast.success("Password reset successfully. Please sign in.");
      router.push("/login");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to reset password";
      setServerError(message);
      toast.error(message);
    }
  };

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#f7fbf7]">
        <div className="size-10 animate-spin rounded-full border-4 border-emerald-100 border-t-[#0aad0a]" />
      </div>
    );
  }

  return (
    <AuthResetShell
      step={3}
      title="Create New Password"
      subtitle={`Set a strong password for ${email}`}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {serverError ? (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {serverError}
          </div>
        ) : null}

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            New Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              {...register("newPassword")}
              suppressHydrationWarning
              className={`h-12 w-full rounded-xl border bg-white px-4 pr-11 pl-11 text-sm outline-none transition focus:ring-4 focus:ring-[#0aad0a]/10 ${
                errors.newPassword
                  ? "border-red-300 focus:border-red-400"
                  : "border-gray-200 focus:border-[#0aad0a]"
              }`}
              placeholder="Enter a strong password"
              autoComplete="new-password"
            />
            <FaLock className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400" />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400"
              aria-label={showPassword ? "Hide password" : "Show password"}
              suppressHydrationWarning
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          {errors.newPassword ? (
            <p className="mt-1.5 text-xs font-medium text-red-500">
              {errors.newPassword.message}
            </p>
          ) : null}

          {passwordValue ? (
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Strength</span>
                <span className="font-semibold text-gray-700">
                  {strength.label}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full transition-all ${strength.color}`}
                  style={{ width: strength.width }}
                />
              </div>
            </div>
          ) : null}

          <ul className="mt-3 space-y-1.5">
            {rules.map((rule) => {
              const ok = rule.test(passwordValue);
              return (
                <li
                  key={rule.id}
                  className={`flex items-center gap-2 text-xs ${
                    ok ? "text-[#0aad0a]" : "text-gray-400"
                  }`}
                >
                  {ok ? (
                    <FaCheck className="size-3" />
                  ) : (
                    <FaTimes className="size-3" />
                  )}
                  {rule.label}
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Confirm Password
          </label>
          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              {...register("confirmPassword")}
              suppressHydrationWarning
              className={`h-12 w-full rounded-xl border bg-white px-4 pr-11 pl-11 text-sm outline-none transition focus:ring-4 focus:ring-[#0aad0a]/10 ${
                errors.confirmPassword
                  ? "border-red-300 focus:border-red-400"
                  : "border-gray-200 focus:border-[#0aad0a]"
              }`}
              placeholder="Re-enter your password"
              autoComplete="new-password"
            />
            <FaLock className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400" />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400"
              aria-label={showConfirm ? "Hide password" : "Show password"}
              suppressHydrationWarning
            >
              {showConfirm ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          {errors.confirmPassword ? (
            <p className="mt-1.5 text-xs font-medium text-red-500">
              {errors.confirmPassword.message}
            </p>
          ) : null}
        </div>

        <button
          disabled={isSubmitting}
          type="submit"
          suppressHydrationWarning
          className="h-12 w-full rounded-xl bg-[#0aad0a] text-base font-bold text-white shadow-lg shadow-emerald-200 transition hover:bg-[#099409] disabled:opacity-70"
        >
          {isSubmitting ? "Updating password..." : "Reset Password"}
        </button>
      </form>

      <div className="mt-6 text-center">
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
