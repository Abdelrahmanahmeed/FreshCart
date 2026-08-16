"use client";

import { updateUserData } from "@/Services/Auth/UpdateUserData";
import {
  updateUserSchema,
  type UpdateUserFormData,
} from "@/schemas/update-user.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FiMail, FiPhone, FiUser } from "react-icons/fi";
import { toast } from "sonner";

export default function UpdateUserForm() {
  const { data: session, update } = useSession();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UpdateUserFormData>({
    resolver: zodResolver(updateUserSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
    },
  });

  useEffect(() => {
    if (!session?.user) return;
    reset({
      name: session.user.name || "",
      email: session.user.email || "",
      phone: session.user.phone || "",
    });
  }, [session, reset]);

  const onSubmit = async (data: UpdateUserFormData) => {
    setServerError("");

    if (!session?.accessToken) {
      toast.error("Please sign in again");
      return;
    }

    try {
      const result = await updateUserData(data, session.accessToken);
      const user = result.user;

      await update({
        name: user?.name || data.name,
        email: user?.email || data.email,
        phone: user?.phone || data.phone,
      });

      reset({
        name: user?.name || data.name,
        email: user?.email || data.email,
        phone: user?.phone || data.phone,
      });

      toast.success(result.message || "Profile updated successfully");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update profile";
      setServerError(message);
      toast.error(message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5 flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#0aad0a]">
          <FiUser className="size-5" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Profile Information
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">
            Update your personal details
          </p>
        </div>
      </div>

      {serverError ? (
        <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {serverError}
        </div>
      ) : null}

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Full Name
          </label>
          <div className="relative">
            <input
              type="text"
              {...register("name")}
              placeholder="Enter your full name"
              suppressHydrationWarning
              className={`h-11 w-full rounded-xl border bg-white pr-3 pl-11 text-sm outline-none transition focus:ring-4 focus:ring-[#0aad0a]/10 ${
                errors.name
                  ? "border-red-300 focus:border-red-400"
                  : "border-gray-200 focus:border-[#0aad0a]"
              }`}
            />
            <FiUser className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400" />
          </div>
          {errors.name ? (
            <p className="mt-1.5 text-xs font-medium text-red-500">
              {errors.name.message}
            </p>
          ) : null}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Email Address
          </label>
          <div className="relative">
            <input
              type="email"
              {...register("email")}
              placeholder="Enter your email"
              suppressHydrationWarning
              className={`h-11 w-full rounded-xl border bg-white pr-3 pl-11 text-sm outline-none transition focus:ring-4 focus:ring-[#0aad0a]/10 ${
                errors.email
                  ? "border-red-300 focus:border-red-400"
                  : "border-gray-200 focus:border-[#0aad0a]"
              }`}
            />
            <FiMail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400" />
          </div>
          {errors.email ? (
            <p className="mt-1.5 text-xs font-medium text-red-500">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Phone Number
          </label>
          <div className="relative">
            <input
              type="tel"
              {...register("phone")}
              placeholder="01xxxxxxxxx"
              suppressHydrationWarning
              className={`h-11 w-full rounded-xl border bg-white pr-3 pl-11 text-sm outline-none transition focus:ring-4 focus:ring-[#0aad0a]/10 ${
                errors.phone
                  ? "border-red-300 focus:border-red-400"
                  : "border-gray-200 focus:border-[#0aad0a]"
              }`}
            />
            <FiPhone className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400" />
          </div>
          {errors.phone ? (
            <p className="mt-1.5 text-xs font-medium text-red-500">
              {errors.phone.message}
            </p>
          ) : null}
        </div>
      </div>

      {(session?.userId || session?.user?.id) && (
        <div className="mt-5 rounded-xl bg-gray-50 px-4 py-3">
          <p className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
            Account Information
          </p>
          <p className="mt-1 text-sm text-gray-600">
            User ID:{" "}
            <span className="font-mono text-xs text-gray-800">
              {session.userId || session.user?.id}
            </span>
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting || !isDirty}
        className="mt-5 h-11 rounded-xl bg-[#0aad0a] px-6 text-sm font-bold text-white transition hover:bg-[#099409] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}
