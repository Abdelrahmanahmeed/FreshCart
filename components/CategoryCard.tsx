"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

type CategoryCardProps = {
  id: string;
  name: string;
  image: string;
  priority?: boolean;
};

const FALLBACK = "/freshcart-logo.svg";

export default function CategoryCard({
  id,
  name,
  image,
  priority = false,
}: CategoryCardProps) {
  const [src, setSrc] = useState(image || FALLBACK);
  const [loaded, setLoaded] = useState(false);

  return (
    <Link
      href={`/categories/${id}`}
      className="flex flex-col items-center rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
    >
      <div className="relative mb-4 size-28 overflow-hidden rounded-full border border-gray-100 bg-gray-50 sm:size-32">
        {!loaded && (
          <span className="absolute inset-0 animate-pulse rounded-full bg-gray-100" />
        )}
        <Image
          src={src}
          alt={name}
          fill
          sizes="128px"
          // Bypass Next optimizer — many remote thumbs at once often stall in /_next/image
          unoptimized
          priority={priority}
          className={`object-cover transition-opacity duration-300 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setSrc(FALLBACK);
            setLoaded(true);
          }}
        />
      </div>
      <h2 className="text-center text-sm font-semibold text-gray-800 sm:text-base">
        {name}
      </h2>
    </Link>
  );
}
