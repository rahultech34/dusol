"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  fallbackHref?: string;
  label?: string;
  className?: string;
}

const POLICY_PATHS = ["/privacy-policy", "/terms-conditions", "/disclaimer"];

export function BackButton({
  fallbackHref = "/",
  label = "Back",
  className = "",
}: BackButtonProps) {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined") {
      const returnUrl = sessionStorage.getItem("dusol_return_url");
      if (
        returnUrl &&
        returnUrl.startsWith("/") &&
        !POLICY_PATHS.includes(returnUrl.split("?")[0])
      ) {
        router.push(returnUrl);
        return;
      }

      const sameOriginReferrer =
        document.referrer && document.referrer.startsWith(window.location.origin);
      if (window.history.length > 1 && (!document.referrer || sameOriginReferrer)) {
        router.back();
        return;
      }
    }

    router.push(fallbackHref);
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 backdrop-blur-md transition-all cursor-pointer ${className}`}
    >
      <ArrowLeft className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
}
