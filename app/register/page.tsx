"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { FaFacebook, FaGoogle, FaStar, FaUser } from "react-icons/fa";
import { FaShieldHalved, FaTruckFast } from "react-icons/fa6";
import { registerUser } from "@/Services/Auth/Signup";
import {
  registerSchema,
  type RegisterFormData,
} from "@/schemas/register.schema";
import { toast } from "sonner";

const defaultValues: RegisterFormData = {
  name: "",
  email: "",
  password: "",
  rePassword: "",
  phone: "",
};

function getStrength(password: string) {
  if (!password) {
    return { label: "Empty", width: "0%", color: "bg-gray-200" };
  }

  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 2) {
    return { label: "Weak", width: "33%", color: "bg-red-500" };
  }

  if (score <= 3) {
    return { label: "Medium", width: "66%", color: "bg-amber-400" };
  }

  return { label: "Strong", width: "100%", color: "bg-green-500" };
}

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    defaultValues,
    resolver: zodResolver(registerSchema),
    mode: "onChange",
  });

  const passwordValue = watch("password") || "";
  const emailValue = watch("email") || "";
  const strengthInfo = getStrength(passwordValue);

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);

    try {
      await registerUser(data);

      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        toast.success("Account created successfully! Please sign in.");
        setTimeout(() => {
          router.push("/login");
        }, 1500);
        return;
      }

      toast.success("Account created successfully! Welcome to FreshCart 🎉");
      setTimeout(() => {
        router.push("/");
        router.refresh();
      }, 1500);
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Failed to create account"
      );
    }
  };

  return (
    <main className="flex min-h-screen items-center bg-gray-50 py-10">
      <div className="container mx-auto grid max-w-7xl grid-cols-1 gap-12 p-4 lg:grid-cols-2">
        {/* Left side */}
        <div className="hidden flex-col lg:flex">
          <h1 className="text-4xl font-bold text-gray-900">
            Welcome to <span className="text-green-600">FreshCart</span>
          </h1>
          <p className="mt-2 mb-4 text-xl text-gray-600">
            Join thousands of happy customers who enjoy fresh groceries
            delivered right to their doorstep.
          </p>

          <ul className="my-8 space-y-6">
            <li className="flex items-start gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-green-100 text-lg text-green-600">
                <FaStar />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Premium Quality
                </h2>
                <p className="text-sm text-gray-600">
                  Premium quality products sourced from trusted suppliers.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-green-100 text-lg text-green-600">
                <FaTruckFast />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Fast Delivery
                </h2>
                <p className="text-sm text-gray-600">
                  Same-day delivery available in most areas
                </p>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-green-100 text-lg text-green-600">
                <FaShieldHalved />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Secure Shopping
                </h2>
                <p className="text-sm text-gray-600">
                  Your data and payments are completely secure
                </p>
              </div>
            </li>
          </ul>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-4">
              <div className="flex size-12 items-center justify-center overflow-hidden rounded-full bg-emerald-50 text-emerald-600">
                <FaUser />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800">
                  Sarah Johnson
                </h3>
                <div className="flex text-xs text-yellow-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <FaStar key={i} />
                  ))}
                </div>
              </div>
            </div>
            <p className="text-md leading-relaxed font-medium text-[#4a5565] italic">
              &quot;FreshCart has transformed my shopping experience. The
              quality of the products is outstanding, and the delivery is always
              on time. Highly recommend!&quot;
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="rounded-2xl border border-gray-100 bg-white px-8 py-10 shadow-xl">
          <div className="mb-8 text-center">
            <h2 className="mb-2 text-3xl font-semibold text-[#364153]">
              Create Your Account
            </h2>
            <p className="text-md font-medium text-[#364153]">
              Start your fresh journey with us today
            </p>
          </div>

          <div className="mb-8 flex gap-4">
            <button
              type="button"
              suppressHydrationWarning
              className="text-md flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 py-2.5 font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              <FaGoogle className="text-red-500" /> Google
            </button>
            <button
              type="button"
              suppressHydrationWarning
              className="text-md flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 py-2.5 font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              <FaFacebook className="text-blue-600" /> Facebook
            </button>
          </div>

          <div className="relative my-8 text-center">
            <div className="absolute inset-0 flex items-center px-2">
              <div className="w-full border-t border-gray-200" />
            </div>
            <span className="relative bg-white px-4 text-sm text-gray-400">
              or
            </span>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            {serverError && !emailValue ? (
              <p className="rounded-lg border border-red-100 bg-red-50 p-2 text-xs font-medium text-red-600">
                {serverError}
              </p>
            ) : null}

            <div className="space-y-1.5">
              <label
                className="text-sm font-semibold text-gray-700"
                htmlFor="name"
              >
                Name*
              </label>
              <input
                id="name"
                type="text"
                suppressHydrationWarning
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-green-600 focus:ring-2 focus:ring-green-500/20"
                placeholder="Ali"
                {...register("name")}
              />
              {errors.name ? (
                <p className="mt-1 text-xs text-red-500">
                  {errors.name.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label
                className="text-sm font-semibold text-gray-700"
                htmlFor="email"
              >
                Email*
              </label>
              <input
                id="email"
                type="email"
                suppressHydrationWarning
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-green-600 focus:ring-2 focus:ring-green-500/20"
                placeholder="ali@example.com"
                {...register("email", {
                  onChange: () => setServerError(null),
                })}
              />
              {errors.email ? (
                <p className="mt-1 text-xs text-red-500">
                  {errors.email.message}
                </p>
              ) : null}
              {serverError && emailValue !== "" && !errors.email ? (
                <p className="mt-1 rounded-lg border border-red-100 bg-red-50 p-2 text-xs font-medium text-red-600">
                  {serverError}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label
                className="text-sm font-semibold text-gray-700"
                htmlFor="password"
              >
                Password*
              </label>
              <input
                id="password"
                type="password"
                suppressHydrationWarning
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-green-600 focus:ring-2 focus:ring-green-500/20"
                placeholder="create a strong password"
                {...register("password")}
              />
              <div className="mt-2 flex items-center gap-2">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full transition-all duration-300 ${strengthInfo.color}`}
                    style={{ width: strengthInfo.width }}
                  />
                </div>
                <span className="min-w-15 text-[10px] font-medium text-gray-400">
                  {strengthInfo.label}
                </span>
              </div>
              {errors.password ? (
                <p className="mt-1 text-xs text-red-500">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label
                className="text-sm font-semibold text-gray-700"
                htmlFor="rePassword"
              >
                Confirm Password*
              </label>
              <input
                id="rePassword"
                type="password"
                suppressHydrationWarning
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-green-600 focus:ring-2 focus:ring-green-500/20"
                placeholder="confirm your password"
                {...register("rePassword")}
              />
              {errors.rePassword ? (
                <p className="mt-1 text-xs text-red-500">
                  {errors.rePassword.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label
                className="text-sm font-semibold text-gray-700"
                htmlFor="phone"
              >
                Phone Number*
              </label>
              <input
                id="phone"
                type="tel"
                suppressHydrationWarning
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none transition-all focus:border-green-600 focus:ring-2 focus:ring-green-500/20"
                placeholder="01012345678"
                {...register("phone")}
              />
              {errors.phone ? (
                <p className="mt-1 text-xs text-red-500">
                  {errors.phone.message}
                </p>
              ) : null}
            </div>

            <div className="flex items-center gap-2 py-2">
              <input
                type="checkbox"
                id="terms"
                required
                suppressHydrationWarning
                className="size-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <label htmlFor="terms" className="text-sm text-gray-600">
                I agree to the{" "}
                <Link href="/terms" className="text-green-600 hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="text-green-600 hover:underline">
                  Privacy Policy
                </Link>{" "}
                *
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              suppressHydrationWarning
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3.5 font-bold text-white shadow-lg shadow-green-600/20 transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Creating Account..." : "Create My Account"}
            </button>
          </form>

          <p className="mt-8 border-t border-gray-100 pt-8 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-green-600 hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
