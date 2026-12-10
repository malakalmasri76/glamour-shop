/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";

type Props = { images: string[]; name: string; type: string };

export default function ProductGallery({ images, name, type }: Props) {
  const [active, setActive] = useState(0);
  const main = images[active];

  return (
    <div>
      <div className="relative aspect-4/5 overflow-hidden rounded-3xl bg-sand">
        {main ? (
          <img src={main} alt={name} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-blush/60 via-sand to-cream font-display text-3xl text-cocoa/60"
          >
            {type}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <ul className="mt-4 grid grid-cols-5 gap-3">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                aria-label={`Show image ${i + 1} of ${images.length}`}
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className={`block aspect-square w-full overflow-hidden rounded-xl border-2 transition duration-200 ${
                  i === active ? "border-cocoa" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}