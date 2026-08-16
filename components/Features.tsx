import {
  FiHeadphones,
  FiRefreshCw,
  FiShield,
  FiTruck,
} from "react-icons/fi";

const features = [
  {
    title: "Free Shipping",
    description: "On orders over 500 EGP",
    icon: FiTruck,
    iconWrap: "bg-blue-50 text-blue-500",
  },
  {
    title: "Secure Payment",
    description: "100% secure transactions",
    icon: FiShield,
    iconWrap: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Easy Returns",
    description: "14-day return policy",
    icon: FiRefreshCw,
    iconWrap: "bg-orange-50 text-orange-500",
  },
  {
    title: "24/7 Support",
    description: "Dedicated support team",
    icon: FiHeadphones,
    iconWrap: "bg-purple-50 text-purple-500",
  },
];

export default function Features() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <div
              key={feature.title}
              className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div
                className={`flex size-12 shrink-0 items-center justify-center rounded-full ${feature.iconWrap}`}
              >
                <Icon className="size-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  {feature.title}
                </h3>
                <p className="mt-0.5 text-xs text-gray-500">
                  {feature.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
