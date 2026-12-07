import React from "react";
import Image from "next/image";

/**
 * Full-bleed DU campus background image with a light neutral dark scrim
 * so the photo appears in natural color while hero text remains readable.
 */
export function HeroBackground() {
  return (
    <>
      <Image
        src="/images/dusol-img.jpg"
        alt="University of Delhi School of Open Learning Campus"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/45 to-black/35 pointer-events-none"
      />
    </>
  );
}
