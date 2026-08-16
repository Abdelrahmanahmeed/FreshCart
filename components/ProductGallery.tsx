"use client";

import Image from "next/image";
import { useState } from "react";

type ProductGalleryProps = {
  title: string;
  images: string[];
};

export default function ProductGallery({ title, images }: ProductGalleryProps) {
  const [activeImage, setActiveImage] = useState(images[0]);

  return (
    <div>
      <div className="relative mb-4 aspect-square overflow-hidden rounded-xl border border-gray-200 bg-white p-4">
        <Image
          src={activeImage}
          alt={title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-contain p-4"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        {images.map((image) => {
          const isActive = image === activeImage;

          return (
            <button
              key={image}
              type="button"
              onClick={() => setActiveImage(image)}
              className={`relative size-20 overflow-hidden rounded-lg border-2 bg-white p-1 transition ${
                isActive
                  ? "border-[#0aad0a]"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="80px"
                className="object-contain p-1"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
