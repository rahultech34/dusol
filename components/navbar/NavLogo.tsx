import React from "react";
import Link from "next/link";
import Image from "next/image";

interface NavLogoProps {
  className?: string;
}

export function NavLogo({ className = "" }: NavLogoProps) {
  return (
    <div className={`flex items-center ${className}`}>
      <Link
        href="/"
        aria-label="Edukyu Home"
        title="Edukyu Home"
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
    </div>
  );
}
