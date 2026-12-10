import React from "react";
import Link from "next/link";
import Image from "next/image";

interface NavLogoProps {
  className?: string;
  isCompact?: boolean;
}

export function NavLogo({ className = "", isCompact = false }: NavLogoProps) {
  return (
    <div className={`flex items-center gap-2.5 sm:gap-3.5 ${className}`}>
      {/* 1. Edukyu Brand Logo (First) */}
      <Link
        href="/"
        aria-label="Edukyu - DU SOL Home"
        title="Edukyu - DU SOL Home"
        className="flex items-center transition-opacity hover:opacity-85 shrink-0"
      >
        <div className="relative w-[84px] sm:w-[98px] md:w-[104px] h-6 sm:h-7">
          <Image
            src="https://edukyu.com/Resources/Images/Edukyu_Logo.jpeg"
            alt="Edukyu Logo"
            fill
            sizes="(max-width: 640px) 84px, (max-width: 768px) 98px, 104px"
            className="object-contain object-left"
            priority
          />
        </div>
      </Link>

      {/* Subtle Vertical Divider */}
      <div className="h-6 sm:h-7 w-[1.5px] bg-slate-200 shrink-0" aria-hidden="true" />

      {/* 2. DU SOL Brand Link (Then DU SOL) */}
      <Link
        href="/"
        aria-label="DU SOL - School of Open Learning, University of Delhi"
        className="group flex flex-col justify-center transition-transform duration-200 active:scale-95"
      >
        {/* Brand Typography */}
        <div className="flex flex-col leading-none">
          <span className="text-base sm:text-lg font-black tracking-tight text-slate-900 group-hover:text-[#652a7c] transition-colors">
            DU<span className="text-[#652a7c]">·</span>SOL
          </span>

          {!isCompact && (
            <div className="flex flex-col mt-0.5">
              <span className="text-[9.5px] sm:text-[10px] font-semibold tracking-wide text-slate-700 uppercase leading-tight">
                School of Open Learning
              </span>
              <span className="text-[8px] sm:text-[8.5px] font-medium text-slate-500 tracking-tight hidden xs:inline sm:inline leading-tight">
                University of Delhi · NAAC A+
              </span>
            </div>
          )}
        </div>
      </Link>
    </div>
  );
}
