"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import {
  FaClock,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaFacebook,
  FaGoogle,
  FaLock,
  FaStar,
  FaTruck,
  FaUsers,
} from "react-icons/fa";
import { FaShieldHalved } from "react-icons/fa6";
import Image from "next/image";
import Link from "next/link";

function getSafeCallbackUrl(raw: string | null) {
  if (!raw) return "/";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
        return;
      }

      toast.success("Login successful! Welcome back 👋");
      setTimeout(() => {
        router.push(callbackUrl);
        router.refresh();
      }, 800);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="container mx-auto px-4 py-16" id="login-section">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
        {/* Left image panel */}
        <div className="hidden lg:block">
          <div className="space-y-6 text-center">
            <div className="relative h-96 w-full">
              <Image
                src="/2e5810ff3e-e750761ebcd4ae5907db.png"
                alt="fresh vegetables"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="rounded-2xl object-cover shadow-lg"
                priority
              />
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-gray-800">
                FreshCart - Your One-Stop Shop
              </h2>
              <p className="text-lg text-gray-600">
                Join thousands of happy customers today
              </p>
              <div className="flex items-center justify-center space-x-8 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <FaTruck className="text-green-600" /> Free Delivery
                </div>
                <div className="flex items-center gap-2">
                  <FaShieldHalved className="text-green-600" /> Secure Payment
                </div>
                <div className="flex items-center gap-2">
                  <FaClock className="text-green-600" /> 24/7 Support
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Login form */}
        <div className="w-full">
          <div className="rounded-2xl border border-gray-50 bg-white p-8 shadow-xl lg:p-12">
            <div className="mb-8 text-center">
              <div className="mb-4 flex items-center justify-center">
                <span className="text-3xl font-bold text-green-600">
                  Fresh<span className="text-gray-800">Cart</span>
                </span>
              </div>
              <h1 className="mb-2 text-2xl font-bold text-gray-800">
                Welcome Back!
              </h1>
              <p className="text-gray-600">Sign in to continue shopping</p>
            </div>

            <div className="mb-6 space-y-3">
              <button
                type="button"
                suppressHydrationWarning
                className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-gray-100 px-4 py-3 transition-all hover:border-green-200 hover:bg-green-50"
              >
                <FaGoogle className="text-red-500" />
                <span className="font-medium">Google</span>
              </button>
              <button
                type="button"
                suppressHydrationWarning
                className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-gray-100 px-4 py-3 transition-all hover:border-green-200 hover:bg-green-50"
              >
                <FaFacebook className="text-blue-600" />
                <span className="font-medium">Facebook</span>
              </button>
            </div>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-4 text-xs font-medium tracking-wide text-gray-400 uppercase">
                  Or email
                </span>
              </div>
            </div>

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
                    name="email"
                    required
                    suppressHydrationWarning
                    className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 pl-12 transition-all focus:border-green-500 focus:ring-4 focus:ring-green-500/10"
                    placeholder="name@example.com"
                    type="email"
                    autoComplete="email"
                  />
                  <FaEnvelope className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400" />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="block text-sm font-semibold text-gray-700">
                    Password
                  </label>
                  <Link
                    href="/forget-password"
                    className="text-sm font-semibold text-green-600 hover:text-green-700"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    name="password"
                    required
                    suppressHydrationWarning
                    className="w-full rounded-xl border-2 border-gray-100 px-4 py-3 pr-12 pl-12 transition-all focus:border-green-500 focus:ring-4 focus:ring-green-500/10"
                    placeholder="********"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                  />
                  <FaLock className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    suppressHydrationWarning
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="flex items-center">
                <label className="flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    name="remember"
                    suppressHydrationWarning
                    className="size-4 rounded border-gray-300 text-green-600 accent-green-600"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-600">
                    Keep me signed in
                  </span>
                </label>
              </div>

              <button
                disabled={isLoading}
                type="submit"
                suppressHydrationWarning
                className="w-full rounded-xl bg-green-600 px-4 py-3.5 text-lg font-bold text-white shadow-lg transition-all hover:bg-green-700 disabled:opacity-70"
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="mt-8 border-t border-gray-100 pt-6 text-center">
              <p className="text-gray-600">
                New to FreshCart?{" "}
                <Link href="/register" className="font-bold text-green-600">
                  Create account
                </Link>
              </p>
            </div>

            <div className="mt-6 flex items-center justify-center space-x-6 text-[10px] font-bold tracking-widest text-gray-400 uppercase">
              <div className="flex items-center gap-1">
                <FaLock /> SSL
              </div>
              <div className="flex items-center gap-1">
                <FaUsers /> 50K+
              </div>
              <div className="flex items-center gap-1">
                <FaStar className="text-yellow-400" /> 4.9
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="size-10 animate-spin rounded-full border-4 border-emerald-100 border-t-[#0aad0a]" />
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
