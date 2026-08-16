import Link from "next/link";
import React from "react";
import { FiBox, FiChevronRight } from "react-icons/fi";

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  breadcrumbSteps?: {
    name: string;
    href?: string;
  }[];
  gradient?: string;
}

export default function PageHeader({
  title,
  description,
  icon = <FiBox className="text-3xl" />,
  breadcrumbSteps = [],
  gradient = "bg-linear-to-br from-emerald-600 via-emerald-500 to-teal-400",
}: PageHeaderProps) {
  return (
    <div className={`${gradient} text-white transition-all duration-500`}>
      <div className="container mx-auto px-4 py-10 sm:py-14">
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-white/70">
          <Link href="/" className="transition-colors hover:text-white">
            Home
          </Link>
          <FiChevronRight className="text-xs text-white/40" />

          {breadcrumbSteps.map((step, index) => (
            <React.Fragment key={`${step.name}-${index}`}>
              {step.href ? (
                <Link
                  href={step.href}
                  className="transition-colors hover:text-white"
                >
                  {step.name}
                </Link>
              ) : (
                <span className="font-medium text-white">{step.name}</span>
              )}
              {index < breadcrumbSteps.length - 1 && (
                <FiChevronRight className="text-xs text-white/40" />
              )}
            </React.Fragment>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-xl ring-1 ring-white/30 backdrop-blur-md">
            {icon}
          </div>

          <div className="space-y-1">
            <h1 className="text-4xl font-bold">{title}</h1>
            {description ? (
              <p className="font-medium text-white/80">{description}</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
