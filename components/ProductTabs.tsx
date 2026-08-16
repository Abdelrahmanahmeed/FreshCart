"use client";

import ProductReviews from "@/components/ProductReviews";
import {
  EXPRESS_SURCHARGE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from "@/lib/shipping";
import { useState } from "react";
import {
  FiCheck,
  FiPackage,
  FiRefreshCw,
  FiShield,
  FiTruck,
} from "react-icons/fi";

type ProductTabsProps = {
  productId: string;
  description: string;
  category: string;
  subcategory?: string;
  brand: string;
  sold: number;
  ratingsAverage: number;
  ratingsQuantity: number;
};

function InfoCard({
  icon,
  title,
  items,
}: {
  icon: React.ReactNode;
  title: string;
  items: string[];
}) {
  return (
    <div className="rounded-2xl border border-green-100 bg-green-50/60 p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-white text-[#0aad0a] shadow-sm">
          {icon}
        </span>
        <h3 className="text-base font-bold text-gray-900">{title}</h3>
      </div>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-sm text-gray-700">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white text-[#0aad0a]">
              <FiCheck className="size-3" strokeWidth={3} />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ProductTabs({
  productId,
  description,
  category,
  subcategory,
  brand,
  sold,
  ratingsAverage,
  ratingsQuantity,
}: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<"details" | "reviews" | "shipping">(
    "details"
  );

  const tabs = [
    { id: "details", label: "Product Details" },
    { id: "reviews", label: `Reviews (${ratingsQuantity})` },
    { id: "shipping", label: "Shipping & Returns" },
  ] as const;

  return (
    <div className="mt-10 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="overflow-x-auto border-b border-gray-200">
        <div className="flex min-w-max gap-1 px-4 sm:gap-2 sm:px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative whitespace-nowrap px-3 py-4 text-sm font-semibold transition sm:px-4 ${
                activeTab === tab.id
                  ? "text-[#0aad0a]"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#0aad0a]" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {activeTab === "details" && (
          <div className="space-y-8">
            <div>
              <h2 className="mb-3 text-lg font-bold text-gray-900">
                About this Product
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-600">
                {description}
              </p>
            </div>

            <div>
              <h2 className="mb-3 text-lg font-bold text-gray-900">
                Product Information
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { label: "Category", value: category },
                  { label: "Subcategory", value: subcategory ?? "—" },
                  { label: "Brand", value: brand },
                  { label: "Items Sold", value: `${sold}+ sold` },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="rounded-xl bg-gray-50 px-4 py-3 text-sm"
                  >
                    <span className="text-gray-500">{row.label}: </span>
                    <span className="font-medium text-gray-800">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-3 text-lg font-bold text-gray-900">
                Key Features
              </h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {[
                  "Premium Quality Product",
                  "100% Authentic Guarantee",
                  "Fast & Secure Packaging",
                  "Quality Tested",
                ].map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2 rounded-xl bg-gray-50 px-3 py-2.5 text-sm text-gray-700"
                  >
                    <span className="flex size-5 items-center justify-center rounded-full bg-green-50 text-[#0aad0a]">
                      <FiCheck className="size-3" strokeWidth={3} />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === "reviews" && (
          <ProductReviews
            productId={productId}
            ratingsAverage={ratingsAverage}
            ratingsQuantity={ratingsQuantity}
          />
        )}

        {activeTab === "shipping" && (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <InfoCard
                icon={<FiTruck className="size-5" />}
                title="Shipping Information"
                items={[
                  `Free shipping on orders over ${FREE_SHIPPING_THRESHOLD} EGP`,
                  `Standard delivery: 2–5 business days (${STANDARD_SHIPPING_FEE} EGP)`,
                  `Express delivery available (+${EXPRESS_SURCHARGE} EGP, 1–2 business days)`,
                  "Track your order anytime from My Orders",
                ]}
              />
              <InfoCard
                icon={<FiRefreshCw className="size-5" />}
                title="Returns & Refunds"
                items={[
                  "30-day hassle-free returns",
                  "Full refund or exchange available",
                  "Free return shipping on defective items",
                  "Easy online return process",
                ]}
              />
            </div>

            <div className="flex gap-3 rounded-2xl border border-gray-100 bg-gray-50 px-4 py-4 sm:items-center sm:px-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#0aad0a] shadow-sm">
                <FiShield className="size-5" />
              </span>
              <div>
                <p className="font-semibold text-gray-900">
                  Buyer Protection Guarantee
                </p>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">
                  Get a full refund if your order doesn&apos;t arrive or isn&apos;t
                  as described. We keep your shopping experience safe and secure.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-green-100 bg-green-50/40 px-4 py-3 text-sm text-gray-600">
              <FiPackage className="mt-0.5 size-4 shrink-0 text-[#0aad0a]" />
              <p>
                Items are packed securely before shipping. Keep the original
                packaging if you need to request a return.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
