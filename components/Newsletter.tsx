"use client";

import type { ReactNode } from "react";
import { FiMail, FiArrowRight, FiTag, FiTruck } from "react-icons/fi";
import { FaLeaf, FaApple, FaGooglePlay, FaStar } from "react-icons/fa";

function FeatureItem({
  icon,
  label,
}: {
  icon: ReactNode;
  label: string;
}) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-3 py-1.5 text-sm text-gray-700 shadow-sm">
      <span className="flex size-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        {icon}
      </span>
      <span className="font-medium">{label}</span>
    </div>
  );
}

function DownloadButton({
  icon,
  store,
  sub,
}: {
  icon: ReactNode;
  store: string;
  sub: string;
}) {
  return (
    <button
      type="button"
      suppressHydrationWarning
      className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left transition hover:bg-white/10"
    >
      <span className="text-2xl text-white">{icon}</span>
      <span className="leading-tight">
        <span className="block text-[11px] text-gray-400">{sub}</span>
        <span className="block text-sm font-semibold text-white">{store}</span>
      </span>
    </button>
  );
}

export default function Newsletter() {
  return (
    <section className="bg-linear-to-b from-white to-gray-50 py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-emerald-100/50 bg-linear-to-br from-emerald-50 via-white to-teal-50 shadow-2xl shadow-emerald-500/10">
          <div className="pointer-events-none absolute top-0 right-0 h-80 w-80 translate-x-1/4 -translate-y-1/2 rounded-full bg-linear-to-br from-emerald-200/40 to-transparent blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 -translate-x-1/4 translate-y-1/2 rounded-full bg-linear-to-tr from-teal-200/30 to-transparent blur-3xl" />

          <div className="relative grid gap-8 p-8 lg:grid-cols-5 lg:p-14">
            <div className="space-y-6 lg:col-span-3">
              <div className="flex items-center gap-4">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30">
                  <FiMail size={24} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold tracking-wide text-emerald-600 uppercase">
                    Newsletter
                  </h3>
                  <p className="text-xs text-gray-500">50,000+ subscribers</p>
                </div>
              </div>

              <div>
                <h2 className="text-3xl leading-snug font-bold text-gray-900 lg:text-4xl">
                  Get the Freshest Updates{" "}
                  <span className="block text-emerald-600">Delivered Free</span>
                </h2>
                <p className="mt-3 text-lg text-gray-500">
                  Weekly recipes, seasonal offers & exclusive member perks.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <FeatureItem
                  icon={<FaLeaf className="text-xs" />}
                  label="Fresh Picks Weekly"
                />
                <FeatureItem
                  icon={<FiTruck className="text-xs" />}
                  label="Free Delivery Codes"
                />
                <FeatureItem
                  icon={<FiTag className="text-xs" />}
                  label="Members-Only Deals"
                />
              </div>

              <form className="pt-2" onSubmit={(e) => e.preventDefault()}>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <input
                      type="email"
                      placeholder="you@example.com"
                      className="w-full rounded-2xl border-2 border-gray-200 bg-white px-5 py-4 text-base text-gray-800 shadow-sm transition-all placeholder:text-gray-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none"
                      required
                      suppressHydrationWarning
                    />
                  </div>
                  <button
                    type="submit"
                    suppressHydrationWarning
                    className="group flex items-center justify-center gap-3 rounded-2xl bg-linear-to-r from-emerald-600 to-emerald-500 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-emerald-500/30 transition-all duration-300 hover:scale-[1.02] hover:from-emerald-500 hover:to-teal-500 hover:shadow-emerald-500/40"
                  >
                    <span>Subscribe</span>
                    <FiArrowRight className="text-sm transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
                <p className="mt-3 pl-1 text-xs text-gray-400">
                  ✨ Unsubscribe anytime. No spam, ever.
                </p>
              </form>
            </div>

            <div className="lg:col-span-2 lg:border-l lg:border-emerald-100 lg:pl-8">
              <div className="flex h-full flex-col justify-center">
                <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-gray-900 to-gray-800 p-8 text-white">
                  <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-emerald-500/20 blur-2xl" />
                  <div className="absolute bottom-0 left-0 h-24 w-24 rounded-full bg-teal-500/20 blur-2xl" />

                  <div className="relative space-y-5">
                    <div className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-400">
                      📱 MOBILE APP
                    </div>
                    <h3 className="text-2xl leading-tight font-bold">
                      Shop Faster on Our App
                    </h3>
                    <p className="text-sm leading-relaxed text-gray-400">
                      Get app-exclusive deals & 15% off your first order.
                    </p>

                    <div className="flex flex-col gap-3 pt-2">
                      <DownloadButton
                        icon={<FaApple />}
                        store="App Store"
                        sub="Download on"
                      />
                      <DownloadButton
                        icon={<FaGooglePlay />}
                        store="Google Play"
                        sub="Get it on"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-2 text-sm">
                      <div className="flex text-yellow-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <FaStar key={i} />
                        ))}
                      </div>
                      <span className="text-gray-400">
                        4.9 • 100K+ downloads
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
