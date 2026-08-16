"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

const slides = [
  {
    id: 1,
    title: "Fresh Products Delivered to your Door",
    desc: "Get 20% off your first order",
    firstBtn: "Shop Now",
    secondBtn: "View Deals",
    image: "/home-slider-1.png",
    firstHref: "/products",
    secondHref: "/products",
  },
  {
    id: 2,
    title: "Premium Quality Guaranteed",
    desc: "Fresh from farm to your table",
    firstBtn: "Shop Now",
    secondBtn: "Learn More",
    image: "/home-slider-1.png",
    firstHref: "/products",
    secondHref: "/products",
  },
  {
    id: 3,
    title: "Fast & Free Delivery",
    desc: "Same day delivery available",
    firstBtn: "Order Now",
    secondBtn: "Delivery Info",
    image: "/home-slider-1.png",
    firstHref: "/products",
    secondHref: "/products",
  },
];

export default function MainHero() {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);

  React.useEffect(() => {
    if (!api) return;

    const onSelect = () => setCurrent(api.selectedScrollSnap());
    api.on("select", onSelect);

    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true }}
      className="relative w-full overflow-hidden"
    >
      <CarouselContent className="ml-0">
        {slides.map((slide) => (
          <CarouselItem key={slide.id} className="basis-full pl-0">
            <div className="relative h-70 w-full overflow-hidden sm:h-85 md:h-100">
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority={slide.id === 1}
                quality={85}
                className="scale-105 object-cover object-right blur-[2px]"
                sizes="100vw"
              />

              {/* soft green wash across the whole image */}
              <div className="absolute inset-0 bg-[#0aad0a]/45" />
              {/* denser green on the left for text, fades but never fully clears */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(10,173,10,0.92) 0%, rgba(10,173,10,0.72) 38%, rgba(10,173,10,0.42) 68%, rgba(10,173,10,0.22) 100%)",
                }}
              />

              <div className="relative z-10 flex h-full flex-col items-start justify-center px-10 sm:px-14 md:px-20 lg:px-24">
                <h2 className="max-w-md text-2xl font-bold leading-tight text-white sm:text-3xl md:max-w-lg md:text-4xl lg:text-5xl">
                  {slide.title}
                </h2>
                <p className="mt-3 text-sm text-white/95 sm:text-base md:text-lg">
                  {slide.desc}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href={slide.firstHref}
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "h-10 rounded-lg bg-white px-5 text-sm font-semibold text-[#0aad0a] hover:bg-white/90"
                    )}
                  >
                    {slide.firstBtn}
                  </Link>
                  <Link
                    href={slide.secondHref}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "h-10 rounded-lg border-white bg-transparent px-5 text-sm font-semibold text-white hover:bg-white/10 hover:text-white"
                    )}
                  >
                    {slide.secondBtn}
                  </Link>
                </div>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>

      <CarouselPrevious className="left-3 size-9 border-0 bg-white text-[#0aad0a] shadow-md hover:bg-white hover:text-[#099409] disabled:opacity-40 md:left-4" />
      <CarouselNext className="right-3 size-9 border-0 bg-white text-[#0aad0a] shadow-md hover:bg-white hover:text-[#099409] disabled:opacity-40 md:right-4" />

      <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Go to slide ${index + 1}`}
            onClick={() => api?.scrollTo(index)}
            suppressHydrationWarning
            className={cn(
              "h-2 rounded-full transition-all",
              current === index
                ? "w-6 bg-white"
                : "w-2 bg-white/60 hover:bg-white/80"
            )}
          />
        ))}
      </div>
    </Carousel>
  );
}
