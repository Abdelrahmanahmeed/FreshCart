"use client";

import { updatePassword } from "@/Services/Auth/UpdatePassword";
import { getPasswordStrength } from "@/schemas/reset-password.schema";
import {
  updatePasswordSchema,
  type UpdatePasswordFormData,
} from "@/schemas/update-password.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn, useSession } from "next-auth/react";
import { useState } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import {
  FiCheck,
  FiEye,
  FiEyeOff,
  FiLock,
  FiX,
} from "react-icons/fi";
import { toast } from "sonner";

const defaultValues: UpdatePasswordFormData = {
  currentPassword: "",
  password: "",
  rePassword: "",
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

export default function ChangePasswordForm() {
  const { data: session } = useSession();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePasswordFormData>({
    defaultValues,
    resolver: zodResolver(updatePasswordSchema),
    mode: "onChange",
  });

  const passwordValue = watch("password") || "";
  const strength = getPasswordStrength(passwordValue);

  const onSubmit = async (data: UpdatePasswordFormData) => {
    setServerError("");

    if (!session?.accessToken) {
      toast.error("Please sign in again");
      return;
    }

    try {
      await updatePassword(data, session.accessToken);

      // Refresh NextAuth session with the new password/token
      if (session.user?.email) {
        await signIn("credentials", {
          email: session.user.email,
          password: data.password,
          redirect: false,
        });
      }

      reset();
      toast.success("Password updated successfully");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update password";
      setServerError(message);
      toast.error(message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <FiLock className="size-5" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-gray-900">Change Password</h2>
          <p className="mt-0.5 text-sm text-gray-500">
            Update your account password
          </p>
        </div>
      </div>

      {serverError ? (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {serverError}
        </div>
      ) : null}

      <PasswordField
        label="Current Password"
        show={showCurrent}
        onToggle={() => setShowCurrent((v) => !v)}
        error={errors.currentPassword?.message}
        registration={register("currentPassword")}
        placeholder="Enter current password"
        autoComplete="current-password"
      />

      <div>
        <PasswordField
          label="New Password"
          show={showNew}
          onToggle={() => setShowNew((v) => !v)}
          error={errors.password?.message}
          registration={register("password")}
          placeholder="Enter a strong new password"
          autoComplete="new-password"
        />

        {passwordValue ? (
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">Strength</span>
              <span className="font-semibold text-gray-700">{strength.label}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-full rounded-full transition-all ${strength.color}`}
                style={{ width: strength.width }}
              />
            </div>
          </div>
        ) : null}

        <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {rules.map((rule) => {
            const ok = rule.test(passwordValue);
            return (
              <li
                key={rule.id}
                className={`flex items-center gap-2 text-xs ${
                  ok ? "text-[#0aad0a]" : "text-gray-400"
                }`}
              >
                {ok ? <FiCheck className="size-3.5" /> : <FiX className="size-3.5" />}
                {rule.label}
              </li>
            );
          })}
        </ul>
      </div>

      <PasswordField
        label="Confirm New Password"
        show={showConfirm}
        onToggle={() => setShowConfirm((v) => !v)}
        error={errors.rePassword?.message}
        registration={register("rePassword")}
        placeholder="Re-enter new password"
        autoComplete="new-password"
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="h-11 w-full rounded-xl bg-orange-500 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-70 sm:w-auto sm:px-8"
      >
        {isSubmitting ? "Updating..." : "Change Password"}
      </button>
    </form>
  );
}

function PasswordField({
  label,
  show,
  onToggle,
  error,
  registration,
  placeholder,
  autoComplete,
}: {
  label: string;
  show: boolean;
  onToggle: () => void;
  error?: string;
  registration: UseFormRegisterReturn;
  placeholder: string;
  autoComplete: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-gray-700">
        {label}
      </label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          {...registration}
          placeholder={placeholder}
          autoComplete={autoComplete}
          suppressHydrationWarning
          className={`h-11 w-full rounded-xl border bg-white pr-11 pl-11 text-sm outline-none transition focus:ring-4 focus:ring-[#0aad0a]/10 ${
            error
              ? "border-red-300 focus:border-red-400"
              : "border-gray-200 focus:border-[#0aad0a]"
          }`}
        />
        <FiLock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400" />
        <button
          type="button"
          onClick={onToggle}
          className="absolute top-1/2 right-3.5 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          aria-label={show ? "Hide password" : "Show password"}
          suppressHydrationWarning
        >
          {show ? <FiEyeOff className="size-4" /> : <FiEye className="size-4" />}
        </button>
      </div>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-500">{error}</p>
      ) : null}
    </div>
  );
}
