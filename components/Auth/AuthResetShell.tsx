import Link from "next/link";
import type { ReactNode } from "react";
import { FaCheck, FaEnvelope, FaKey, FaLock, FaShieldAlt } from "react-icons/fa";

export type ResetStep = 1 | 2 | 3;

type AuthResetShellProps = {
  step: ResetStep;
  title: string;
  subtitle: string;
  children: ReactNode;
};

const steps = [
  { id: 1 as const, label: "Email", icon: FaEnvelope },
  { id: 2 as const, label: "Code", icon: FaKey },
  { id: 3 as const, label: "Password", icon: FaLock },
];

export default function AuthResetShell({
  step,
  title,
  subtitle,
  children,
}: AuthResetShellProps) {
  return (
    <main className="bg-[#f7fbf7] py-10 sm:py-14">
      <div className="container mx-auto px-4">
        <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-[0_20px_60px_rgba(10,173,10,0.08)] lg:grid-cols-2">
          {/* Left panel */}
          <aside className="relative hidden overflow-hidden bg-linear-to-br from-emerald-50 via-white to-teal-50 p-10 lg:flex lg:flex-col lg:justify-between">
            <div className="pointer-events-none absolute -top-16 -left-16 size-56 rounded-full bg-emerald-200/40 blur-2xl" />
            <div className="pointer-events-none absolute right-0 bottom-0 size-64 rounded-full bg-teal-200/30 blur-3xl" />

            <div className="relative space-y-8">
              <div className="flex gap-3">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-[#0aad0a] shadow-sm">
                  <FaEnvelope className="size-5" />
                </span>
                <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-[#0aad0a] shadow-sm">
                  <FaLock className="size-5" />
                </span>
                <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-[#0aad0a] shadow-sm">
                  <FaShieldAlt className="size-5" />
                </span>
              </div>

              <div>
                <h2 className="text-3xl font-bold tracking-tight text-gray-900">
                  Reset Your Password
                </h2>
                <p className="mt-3 max-w-sm text-base leading-relaxed text-gray-600">
                  Don&apos;t worry, it happens to the best of us. We&apos;ll help
                  you get back into your account in no time.
                </p>
              </div>
            </div>

            <ul className="relative mt-10 space-y-3">
              {[
                "Email Verification",
                "Secure Reset",
                "Encrypted & Private",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-sm font-semibold text-gray-700"
                >
                  <span className="flex size-6 items-center justify-center rounded-full bg-[#0aad0a] text-white">
                    <FaCheck className="size-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </aside>

          {/* Right form panel */}
          <section className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
            <div className="mb-8 text-center">
              <Link href="/" className="inline-block text-3xl font-bold">
                <span className="text-[#0aad0a]">Fresh</span>
                <span className="text-gray-900">Cart</span>
              </Link>
              <h1 className="mt-4 text-2xl font-bold text-gray-900">{title}</h1>
              <p className="mt-1.5 text-sm text-gray-500">{subtitle}</p>
            </div>

            {/* Steps */}
            <div className="mb-8 flex items-center justify-center gap-2 sm:gap-3">
              {steps.map((item, index) => {
                const Icon = item.icon;
                const done = step > item.id;
                const active = step === item.id;

                return (
                  <div key={item.id} className="flex items-center gap-2 sm:gap-3">
                    <div className="flex flex-col items-center gap-1.5">
                      <span
                        className={`flex size-10 items-center justify-center rounded-full transition ${
                          active
                            ? "bg-[#0aad0a] text-white shadow-md shadow-emerald-200"
                            : done
                              ? "bg-emerald-100 text-[#0aad0a]"
                              : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {done ? (
                          <FaCheck className="size-3.5" />
                        ) : (
                          <Icon className="size-3.5" />
                        )}
                      </span>
                      <span
                        className={`text-[10px] font-bold tracking-wide uppercase ${
                          active || done ? "text-[#0aad0a]" : "text-gray-400"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    {index < steps.length - 1 ? (
                      <div
                        className={`mb-5 h-0.5 w-8 rounded sm:w-12 ${
                          step > item.id ? "bg-emerald-300" : "bg-gray-200"
                        }`}
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>

            {children}
          </section>
        </div>
      </div>
    </main>
  );
}
