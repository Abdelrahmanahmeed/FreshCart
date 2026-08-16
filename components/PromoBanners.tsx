import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

const promos = [
  {
    id: 1,
    badge: "🔥 Deal of the Day",
    title: "Fresh Organic Fruits",
    description: "Get up to 40% off on selected organic fruits",
    discount: "40% OFF",
    code: "ORGANIC40",
    cta: "Shop Now",
    href: "/products",
    gradient: "from-emerald-600 via-emerald-500 to-teal-500",
    buttonText: "text-emerald-700",
    glow: "bg-emerald-300/30",
  },
  {
    id: 2,
    badge: "✨ New Arrivals",
    title: "Exotic Vegetables",
    description: "Discover our latest collection of premium vegetables",
    discount: "25% OFF",
    code: "FRESH25",
    cta: "Explore Now",
    href: "/products",
    gradient: "from-orange-500 via-orange-400 to-rose-400",
    buttonText: "text-orange-600",
    glow: "bg-orange-200/30",
  },
];

export default function PromoBanners() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {promos.map((promo) => (
          <div
            key={promo.id}
            className={`relative overflow-hidden rounded-3xl bg-linear-to-br ${promo.gradient} p-6 text-white shadow-lg sm:p-8`}
          >
            <div
              className={`pointer-events-none absolute -top-10 -right-10 size-40 rounded-full ${promo.glow} blur-2xl`}
            />
            <div
              className={`pointer-events-none absolute -bottom-16 -left-10 size-48 rounded-full ${promo.glow} blur-2xl`}
            />

            <div className="relative z-10">
              <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                {promo.badge}
              </span>

              <h3 className="mt-4 text-2xl font-bold sm:text-3xl">
                {promo.title}
              </h3>
              <p className="mt-2 max-w-sm text-sm text-white/90 sm:text-base">
                {promo.description}
              </p>

              <div className="mt-5 flex flex-wrap items-end gap-3">
                <span className="text-3xl font-black tracking-tight sm:text-4xl">
                  {promo.discount}
                </span>
                <span className="pb-1 text-sm text-white/90">
                  Use code:{" "}
                  <span className="font-bold text-white">{promo.code}</span>
                </span>
              </div>

              <Link
                href={promo.href}
                className={`mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold ${promo.buttonText} transition hover:bg-white/90`}
              >
                {promo.cta}
                <FiArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
