import type { Program, StudentZoneItem } from "./types";

export const DEFAULT_SITE_URL = "https://dusoladmission.edukyu.com";

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : DEFAULT_SITE_URL)
  ).replace(/\/+$/, "");
}

/**
 * Maps internal/legacy program IDs or slugs to canonical SEO slugs matching
 * the target URL structure on https://dusoladmission.edukyu.com.
 */
export const PROGRAM_CANONICAL_SLUGS: Record<string, string> = {
  // UG Programs (root level: /{slug})
  "bachelor-of-arts": "distance-ba-from-dusol",
  ba: "distance-ba-from-dusol",
  "distance-ba": "distance-ba-from-dusol",
  "distance-ba-from-dusol": "distance-ba-from-dusol",

  "bachelor-of-business-administration": "distance-bba-from-dusol",
  bba: "distance-bba-from-dusol",
  "distance-bba": "distance-bba-from-dusol",
  "distance-bba-from-dusol": "distance-bba-from-dusol",

  "bachelor-of-management-studies": "distance-bms-from-dusol",
  bms: "distance-bms-from-dusol",
  "distance-bms": "distance-bms-from-dusol",
  "distance-bms-from-dusol": "distance-bms-from-dusol",

  "bachelor-of-commerce": "distance-bcom-from-dusol",
  bcom: "distance-bcom-from-dusol",
  "distance-bcom": "distance-bcom-from-dusol",
  "distance-bcom-from-dusol": "distance-bcom-from-dusol",

  "bachelor-of-library-and-information-science": "distance-blis-from-dusol",
  blis: "distance-blis-from-dusol",
  "distance-blis": "distance-blis-from-dusol",
  "distance-blis-from-dusol": "distance-blis-from-dusol",

  "bachelor-of-computer-application": "distance-bca-from-dusol",
  bca: "distance-bca-from-dusol",
  "distance-bca": "distance-bca-from-dusol",
  "distance-bca-from-dusol": "distance-bca-from-dusol",

  "bachelor-of-technology": "online-btech-from-dusol",
  btech: "online-btech-from-dusol",
  "b-tech": "online-btech-from-dusol",
  "distance-btech": "online-btech-from-dusol",
  "online-btech": "online-btech-from-dusol",
  "online-btech-from-dusol": "online-btech-from-dusol",

  // PG Programs (root level: /{slug})
  "master-of-arts": "distance-ma-from-dusol",
  ma: "distance-ma-from-dusol",
  "distance-ma": "distance-ma-from-dusol",
  "distance-ma-from-dusol": "distance-ma-from-dusol",

  "master-of-business-administration": "distance-mba-from-dusol",
  mba: "distance-mba-from-dusol",
  "distance-mba": "distance-mba-from-dusol",
  "distance-mba-from-dusol": "distance-mba-from-dusol",

  "master-of-commerce": "distance-mcom-from-dusol",
  mcom: "distance-mcom-from-dusol",
  "distance-mcom": "distance-mcom-from-dusol",
  "distance-mcom-from-dusol": "distance-mcom-from-dusol",

  "master-of-library-and-information-science": "distance-mlis-from-dusol",
  mlis: "distance-mlis-from-dusol",
  "distance-mlis": "distance-mlis-from-dusol",
  "distance-mlis-from-dusol": "distance-mlis-from-dusol",

  "master-of-journalism-and-mass-communication": "online-mjmc-from-dusol",
  mjmc: "online-mjmc-from-dusol",
  "distance-mjmc": "online-mjmc-from-dusol",
  "online-mjmc": "online-mjmc-from-dusol",
  "master-of-journalism": "online-mjmc-from-dusol",
  "online-mjmc-from-dusol": "online-mjmc-from-dusol",

  // MBA Specializations (/mba/{slug})
  "mba-information-technology": "dusol-mba-in-information-technology",
  "mba-it": "dusol-mba-in-information-technology",
  "distance-mba-it": "dusol-mba-in-information-technology",
  "online-mba-it": "dusol-mba-in-information-technology",
  "mba-in-information-technology": "dusol-mba-in-information-technology",
  "dusol-mba-in-information-technology": "dusol-mba-in-information-technology",

  "mba-business-analytics": "dusol-mba-in-business-analytics",
  "mba-analytics": "dusol-mba-in-business-analytics",
  "distance-mba-analytics": "dusol-mba-in-business-analytics",
  "online-mba-analytics": "dusol-mba-in-business-analytics",
  "mba-ba": "dusol-mba-in-business-analytics",
  "mba-in-business-analytics": "dusol-mba-in-business-analytics",
  "dusol-mba-in-business-analytics": "dusol-mba-in-business-analytics",

  "mba-rural-management": "dusol-mba-in-rural-management",
  "distance-mba-rural-management": "dusol-mba-in-rural-management",
  "online-mba-rural-management": "dusol-mba-in-rural-management",
  "mba-in-rural-management": "dusol-mba-in-rural-management",
  "rural-management": "dusol-mba-in-rural-management",
  "dusol-mba-in-rural-management": "dusol-mba-in-rural-management",

  "mba-retail-management": "dusol-mba-in-retail-management",
  "distance-mba-retail-management": "dusol-mba-in-retail-management",
  "online-mba-retail-management": "dusol-mba-in-retail-management",
  "mba-in-retail-management": "dusol-mba-in-retail-management",
  "retail-management": "dusol-mba-in-retail-management",
  "dusol-mba-in-retail-management": "dusol-mba-in-retail-management",

  "mba-business-management": "dusol-mba-in-business-management",
  "distance-mba-business-management": "dusol-mba-in-business-management",
  "online-mba-business-management": "dusol-mba-in-business-management",
  "mba-in-business-management": "dusol-mba-in-business-management",
  "business-management": "dusol-mba-in-business-management",
  "dusol-mba-in-business-management": "dusol-mba-in-business-management",

  "mba-project-management": "dusol-mba-in-project-management",
  "distance-mba-project-management": "dusol-mba-in-project-management",
  "online-mba-project-management": "dusol-mba-in-project-management",
  "mba-in-project-management": "dusol-mba-in-project-management",
  "project-management": "dusol-mba-in-project-management",
  "dusol-mba-in-project-management": "dusol-mba-in-project-management",

  "mba-marketing-management": "dusol-mba-in-marketing-management",
  "distance-mba-marketing-management": "dusol-mba-in-marketing-management",
  "online-mba-marketing-management": "dusol-mba-in-marketing-management",
  "mba-in-marketing-management": "dusol-mba-in-marketing-management",
  "marketing-management": "dusol-mba-in-marketing-management",
  "mba-marketing": "dusol-mba-in-marketing-management",
  "distance-mba-marketing": "dusol-mba-in-marketing-management",
  "dusol-mba-in-marketing-management": "dusol-mba-in-marketing-management",

  "mba-hospital-administration": "dusol-mba-in-hospital-administration-management",
  "distance-mba-hospital-administration": "dusol-mba-in-hospital-administration-management",
  "online-mba-hospital-administration": "dusol-mba-in-hospital-administration-management",
  "mba-in-hospital-administration": "dusol-mba-in-hospital-administration-management",
  "hospital-administration": "dusol-mba-in-hospital-administration-management",
  "mba-hospital-administration-management": "dusol-mba-in-hospital-administration-management",
  "distance-mba-hospital-administration-management": "dusol-mba-in-hospital-administration-management",
  "online-mba-hospital-administration-management": "dusol-mba-in-hospital-administration-management",
  "mba-in-hospital-administration-management": "dusol-mba-in-hospital-administration-management",
  "hospital-administration-management": "dusol-mba-in-hospital-administration-management",
  "dusol-mba-in-hospital-administration-management": "dusol-mba-in-hospital-administration-management",

  "mba-international-trade": "dusol-mba-in-international-trade-management",
  "distance-mba-international-trade": "dusol-mba-in-international-trade-management",
  "online-mba-international-trade": "dusol-mba-in-international-trade-management",
  "mba-in-international-trade": "dusol-mba-in-international-trade-management",
  "international-trade": "dusol-mba-in-international-trade-management",
  "mba-international-trade-management": "dusol-mba-in-international-trade-management",
  "distance-mba-international-trade-management": "dusol-mba-in-international-trade-management",
  "online-mba-international-trade-management": "dusol-mba-in-international-trade-management",
  "mba-in-international-trade-management": "dusol-mba-in-international-trade-management",
  "international-trade-management": "dusol-mba-in-international-trade-management",
  "dusol-mba-in-international-trade-management": "dusol-mba-in-international-trade-management",
};

/**
 * Maps internal/legacy Student Zone IDs or slugs to canonical root-level SEO slugs.
 */
export const STUDENT_ZONE_CANONICAL_SLUGS: Record<string, string> = {
  admission: "dusol-admission",
  "du-sol-admission": "dusol-admission",
  "du-sol-admission-2026": "dusol-admission",
  "dusol-admission": "dusol-admission",

  "courses-fees": "dusol-courses-fees",
  "du-sol-courses-fees": "dusol-courses-fees",
  "dusol-courses-fees": "dusol-courses-fees",
  "dusol-courses-fees-list-2026": "dusol-courses-fees",

  "hall-ticket": "dusol-hall-ticket",
  "du-sol-hall-ticket": "dusol-hall-ticket",
  "dusol-hall-ticket": "dusol-hall-ticket",

  "study-material": "du-sol-distance-study-material",
  "du-sol-study-material": "du-sol-distance-study-material",
  "du-sol-distance-study-material": "du-sol-distance-study-material",

  result: "dusol-result",
  "du-sol-result": "dusol-result",
  "dusol-result": "dusol-result",

  "library-portal": "dusol-library",
  library: "dusol-library",
  "du-sol-library": "dusol-library",
  "dusol-library": "dusol-library",

  "assignment-status": "du-sol-assignment-status",
  "du-sol-assignment-status": "du-sol-assignment-status",

  "alternative-universities": "alternative-universities",
};

/**
 * Returns all candidate slugs/IDs to query Firestore or defaults for a Student Zone slug.
 */
export function getStudentZoneCandidateSlugs(slug: string): string[] {
  const clean = slug.toLowerCase().trim();
  const canonical = STUDENT_ZONE_CANONICAL_SLUGS[clean] || clean;
  const candidates = new Set<string>([clean, canonical]);

  for (const [alias, target] of Object.entries(STUDENT_ZONE_CANONICAL_SLUGS)) {
    if (target === canonical) {
      candidates.add(alias);
    }
  }

  return Array.from(candidates);
}

export function getCanonicalProgramSlug(program: Pick<Program, "id" | "slug">): string {
  const bySlug = program.slug ? PROGRAM_CANONICAL_SLUGS[program.slug.toLowerCase().trim()] : undefined;
  if (bySlug) return bySlug;

  const byId = program.id ? PROGRAM_CANONICAL_SLUGS[program.id.toLowerCase().trim()] : undefined;
  if (byId) return byId;

  return program.slug || program.id;
}

export function getCanonicalProgramPath(program: Pick<Program, "id" | "slug" | "type">): string {
  const canonicalSlug = getCanonicalProgramSlug(program);
  if (program.type === "mba") {
    return `/mba/${canonicalSlug}`;
  }
  return `/${canonicalSlug}`;
}

export function getCanonicalStudentZoneSlug(itemOrSlug: Pick<StudentZoneItem, "id" | "slug"> | string): string {
  if (typeof itemOrSlug === "string") {
    const clean = itemOrSlug.toLowerCase().trim();
    return STUDENT_ZONE_CANONICAL_SLUGS[clean] || clean;
  }

  const bySlug = itemOrSlug.slug
    ? STUDENT_ZONE_CANONICAL_SLUGS[itemOrSlug.slug.toLowerCase().trim()]
    : undefined;
  if (bySlug) return bySlug;

  const byId = itemOrSlug.id
    ? STUDENT_ZONE_CANONICAL_SLUGS[itemOrSlug.id.toLowerCase().trim()]
    : undefined;
  if (byId) return byId;

  return itemOrSlug.slug || itemOrSlug.id;
}

export function getCanonicalStudentZonePath(itemOrSlug: Pick<StudentZoneItem, "id" | "slug"> | string): string {
  return `/${getCanonicalStudentZoneSlug(itemOrSlug)}`;
}
