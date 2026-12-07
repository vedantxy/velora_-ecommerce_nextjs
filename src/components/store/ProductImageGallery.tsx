"use client";

import { useState } from "react";
import Image from "next/image";

export function ProductImageGallery({
  name,
  images,
}: {
  name: string;
  images: string[];
}) {
  const safeImages = images.length > 0 ? images : ["/images/velora-logo.svg"];
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSrc = safeImages[activeIndex] ?? safeImages[0];

  return (
    <div className="space-y-4">
      <div className="relative aspect-[5/4] overflow-hidden rounded-3xl border border-[#E6DFD3] bg-white p-6">
        <Image
          src={activeSrc}
          alt={`${name} view ${activeIndex + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-contain p-4 transition-all duration-300"
        />
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {safeImages.map((img, i) => {
            const active = i === activeIndex;
            return (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setActiveIndex(i)}
                aria-label={`View photo ${i + 1} of ${name}`}
                aria-pressed={active}
                className={`relative aspect-square overflow-hidden rounded-xl border bg-white p-2 transition-all ${
                  active
                    ? "border-[#18181B] ring-2 ring-[#18181B]/15"
                    : "border-[#E6DFD3] hover:border-[#B85D3B]"
                }`}
              >
                <Image
                  src={img}
                  alt={`${name} thumbnail ${i + 1}`}
                  fill
                  sizes="120px"
                  className="object-contain p-1.5"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
