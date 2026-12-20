"use client";

import Image from "next/image";
import { useState } from "react";

export type GalleryImage = { url: string; alt?: string | null };

export function PdpGallery({
  images,
  productName,
}: {
  images: GalleryImage[];
  productName: string;
}) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [{ url: "/images/products/monitors/0.jpg", alt: productName }];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <Image
          src={list[active].url}
          alt={list[active].alt ?? productName}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          priority
        />
      </div>
      {list.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {list.map((img, i) => (
            <button
              key={img.url + i}
              type="button"
              onClick={() => setActive(i)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-sm border-2 bg-white transition dark:bg-gray-900 ${
                i === active ? "border-brand-500" : "border-gray-200 hover:border-gray-400 dark:border-gray-700"
              }`}
              aria-label={`View image ${i + 1}`}
            >
              <Image src={img.url} alt={img.alt ?? productName} fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
