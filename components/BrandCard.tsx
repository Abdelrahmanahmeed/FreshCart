"use client";

import Image from "next/image";
import Link, { useLinkStatus } from "next/link";
import { FiArrowRight } from "react-icons/fi";

type BrandCardProps = {
  id: string;
  name: string;
  image: string;
};

function BrandCardLoading() {
  const { pending } = useLinkStatus();

  if (!pending) return null;

  return (
    <>
      <span className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 rounded-2xl bg-white/80 backdrop-blur-[1px]">
        <span className="size-8 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
        <span className="text-xs font-medium text-violet-700">Loading...</span>
      </span>

      <span className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
        <span className="flex flex-col items-center gap-3 rounded-2xl bg-white px-8 py-6 shadow-xl">
          <span className="size-10 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
          <span className="text-sm font-semibold text-gray-800">
            Loading products...
          </span>
        </span>
      </span>
    </>
  );
}

export default function BrandCard({ id, name, image }: BrandCardProps) {
  return (
    <Link
      href={`/products?brand=${id}`}
      prefetch={false}
      className="group relative block rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl sm:p-5"
    >
      <BrandCardLoading />

      <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-gray-50 p-4">
        <Image
          alt={name}
          src={image}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
          className="object-contain p-4 transition-transform duration-500 group-hover:scale-110"
        />
      </div>
      <h3 className="truncate text-center text-sm font-semibold text-gray-900 transition-colors group-hover:text-violet-600">
        {name}
      </h3>
      <div className="mt-1.5 flex justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <span className="flex items-center gap-1 text-[10px] font-bold tracking-wider text-violet-600 uppercase">
          View Products
          <FiArrowRight size={10} />
        </span>
      </div>
    </Link>
  );
}
