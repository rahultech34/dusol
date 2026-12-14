"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  BACHELOR_PROGRAMS,
  MASTER_PROGRAMS,
  MBA_SPECIALIZATIONS,
} from "@/components/navbar/nav-data";

interface AdmissionModalContextType {
  isOpen: boolean;
  openModal: (courseOrEvent?: string | React.MouseEvent) => void;
  closeModal: () => void;
  defaultCourse: string;
}

const AdmissionModalContext = createContext<AdmissionModalContextType | undefined>(undefined);

const POLICY_PATHS = ["/privacy-policy", "/terms-conditions", "/disclaimer"];

// Helper to determine the course name from the current route/URL
function getCourseFromPathname(pathname: string): string {
  if (!pathname) return "";
  const allPrograms = [
    ...BACHELOR_PROGRAMS,
    ...MASTER_PROGRAMS,
    ...MBA_SPECIALIZATIONS,
  ];

  // 1. Direct href match
  const directMatch = allPrograms.find((p) => p.href === pathname);
  if (directMatch) return directMatch.name;

  // 2. Slug-based match (e.g., /distance-bcom-from-dusol, /mba/dusol-mba-in-it, etc.)
  const slug = pathname.split("/").filter(Boolean).pop() || "";
  if (!slug) return "";

  const normalizeSlug = (value: string) =>
    value
      .replace(/^(distance-|online-|mba-|dusol-)/, "")
      .replace(/^(mba-in-)/, "")
      .replace(/-from-dusol$/, "");

  const cleanSlug = normalizeSlug(slug);
  const slugMatch = allPrograms.find((p) => {
    const pHrefSlug = p.href.split("/").filter(Boolean).pop() || "";
    const cleanPHrefSlug = normalizeSlug(pHrefSlug);
    return pHrefSlug === slug || cleanPHrefSlug === cleanSlug;
  });

  return slugMatch ? slugMatch.name : "";
}

export function AdmissionModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [defaultCourse, setDefaultCourse] = useState("");
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);

  // Keep track of pages where the popup has already been triggered or explicitly handled in this view
  const triggeredPagesRef = useRef<Set<string>>(new Set());

  // Close modal and sync defaultCourse immediately on route change
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsOpen(false);
    setDefaultCourse(getCourseFromPathname(pathname || ""));
  }

  const openModal = (courseOrEvent?: string | React.MouseEvent) => {
    if (typeof courseOrEvent === "string" && courseOrEvent.trim()) {
      setDefaultCourse(courseOrEvent.trim());
    } else {
      setDefaultCourse(getCourseFromPathname(pathname || ""));
    }
    setIsOpen(true);
    if (pathname) {
      triggeredPagesRef.current.add(pathname);
    }
  };

  const closeModal = () => {
    setIsOpen(false);
    if (pathname) {
      triggeredPagesRef.current.add(pathname);
    }
  };

  // Remember last non-policy page for Back navigation
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      pathname &&
      !pathname.startsWith("/admin") &&
      !pathname.startsWith("/api") &&
      !POLICY_PATHS.includes(pathname)
    ) {
      sessionStorage.setItem(
        "dusol_return_url",
        window.location.pathname + window.location.search
      );
    }
  }, [pathname]);

  // Auto popup form on pages after 10 seconds (10,000 ms)
  useEffect(() => {
    // Exclude admin, internal API routes, and legal/policy pages
    if (
      !pathname ||
      pathname.startsWith("/admin") ||
      pathname.startsWith("/api") ||
      POLICY_PATHS.includes(pathname)
    ) {
      return;
    }

    // If modal already triggered or handled on this page view, or user already submitted an enquiry, skip auto-popup
    if (triggeredPagesRef.current.has(pathname)) {
      return;
    }
    if (typeof window !== "undefined") {
      try {
        if (localStorage.getItem("dusol_enquiry_submitted") === "true") {
          return;
        }
      } catch {}
    }

    const timer = setTimeout(() => {
      if (!triggeredPagesRef.current.has(pathname)) {
        triggeredPagesRef.current.add(pathname);
        setDefaultCourse(getCourseFromPathname(pathname));
        setIsOpen(true);
      }
    }, 10000); // 10 seconds

    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <AdmissionModalContext.Provider value={{ isOpen, openModal, closeModal, defaultCourse }}>
      {children}
    </AdmissionModalContext.Provider>
  );
}

export function useAdmissionModal() {
  const context = useContext(AdmissionModalContext);
  if (!context) {
    throw new Error("useAdmissionModal must be used within an AdmissionModalProvider");
  }
  return context;
}

