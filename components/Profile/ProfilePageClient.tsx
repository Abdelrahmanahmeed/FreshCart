"use client";

import ChangePasswordForm from "@/components/Profile/ChangePasswordForm";
import UpdateUserForm from "@/components/Profile/UpdateUserForm";
import PageHeader from "@/components/PageHeader";
import SignOut from "@/components/SignOut";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { FiMapPin, FiPackage, FiSettings, FiUser } from "react-icons/fi";

export default function ProfilePageClient() {
  const { status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-gray-50">
        <div className="size-10 animate-spin rounded-full border-4 border-emerald-100 border-t-[#0aad0a]" />
      </div>
    );
  }

  const settingsActive = pathname === "/profile";

  return (
    <>
      <PageHeader
        title="My Account"
        description="Manage your addresses and account settings."
        breadcrumbSteps={[{ name: "My Account" }]}
        icon={<FiUser className="text-3xl" />}
        gradient="bg-[#0aad0a]"
      />

      <section className="bg-gray-50 py-8 sm:py-10">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="mb-4 flex justify-end">
            <SignOut variant="nav" />
          </div>

          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <h2 className="mb-3 px-2 text-sm font-bold tracking-wide text-gray-400 uppercase">
                My Account
              </h2>
              <nav className="space-y-1">
                <Link
                  href="/profile/addresses"
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    pathname?.startsWith("/profile/addresses")
                      ? "bg-emerald-50 font-semibold text-[#0aad0a]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <FiMapPin className="size-4" />
                  My Addresses
                </Link>
                <Link
                  href="/profile"
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    settingsActive
                      ? "bg-emerald-50 font-semibold text-[#0aad0a]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <FiSettings className="size-4" />
                  Settings
                </Link>
                <Link
                  href="/orders"
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                >
                  <FiPackage className="size-4" />
                  My Orders
                </Link>
              </nav>
            </aside>

            <div className="space-y-5">
              <UpdateUserForm />
              <ChangePasswordForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
