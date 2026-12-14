import React, { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import {
  findProgramAnyType,
  getAllStudentZoneItems,
  getStudentZoneItemBySlug,
} from "@/lib/firestore-cms";
import {
  STUDENT_ZONE_CANONICAL_SLUGS,
  getCanonicalProgramPath,
  getCanonicalStudentZonePath,
} from "@/lib/url-mappings";
import { ProgramDetailPage } from "@/components/public/ProgramDetailPage";
import { StudentZoneDetailPage } from "@/components/public/StudentZoneDetailPage";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export const dynamic = "force-dynamic";

type ResolvedRootPage =
  | { kind: "program"; program: NonNullable<Awaited<ReturnType<typeof findProgramAnyType>>> }
  | { kind: "student-zone"; item: NonNullable<Awaited<ReturnType<typeof getStudentZoneItemBySlug>>> }
  | null;

const resolveRootSlug = cache(async (slug: string, isPreview: boolean): Promise<ResolvedRootPage> => {
  const clean = slug.toLowerCase().trim();

  // Prioritize Student Zone if the slug is a known Student Zone slug/alias
  if (STUDENT_ZONE_CANONICAL_SLUGS[clean]) {
    const szItem = await getStudentZoneItemBySlug(clean, isPreview);
    if (szItem) return { kind: "student-zone", item: szItem };
  }

  const program = await findProgramAnyType(clean, isPreview);
  if (program) {
    return { kind: "program", program };
  }

  const szItem = await getStudentZoneItemBySlug(clean, isPreview);
  if (szItem) {
    return { kind: "student-zone", item: szItem };
  }

  return null;
});

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  const resolved = await resolveRootSlug(slug, isPreview);
  if (!resolved) {
    return {
      title: "Page Not Found | DU SOL",
    };
  }

  if (resolved.kind === "program") {
    const { program } = resolved;
    const canonicalPath = getCanonicalProgramPath(program);
    const title = program.seoTitle || `${program.name} | DU SOL Admission 2026`;
    const description =
      program.seoDescription ||
      program.overview ||
      `Detailed syllabus, eligibility, and fees for ${program.name} from DU SOL.`;

    return {
      title,
      description,
      alternates: { canonical: canonicalPath },
      openGraph: {
        title: program.seoTitle || program.name,
        description,
        url: canonicalPath,
        images: program.featuredImage ? [{ url: program.featuredImage }] : undefined,
      },
    };
  }

  const { item } = resolved;
  const canonicalPath = getCanonicalStudentZonePath(item);
  const title = item.seoTitle || `${item.title} | DU SOL Student Zone 2026-27`;
  const description =
    item.seoDescription ||
    item.summary ||
    `Direct portal, step-by-step instructions, and updates for ${item.title} from Delhi University SOL.`;

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title: item.seoTitle || item.title,
      description,
      url: canonicalPath,
      images: item.featuredImage ? [{ url: item.featuredImage }] : undefined,
    },
  };
}

export default async function RootSlugPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  const resolved = await resolveRootSlug(slug, isPreview);
  if (!resolved) {
    notFound();
  }

  if (resolved.kind === "program") {
    const canonicalPath = getCanonicalProgramPath(resolved.program);
    if (!isPreview && `/${slug}` !== canonicalPath) {
      permanentRedirect(canonicalPath);
    }
    return <ProgramDetailPage program={resolved.program} />;
  }

  const canonicalPath = getCanonicalStudentZonePath(resolved.item);
  if (!isPreview && `/${slug}` !== canonicalPath) {
    permanentRedirect(canonicalPath);
  }

  const allItems = await getAllStudentZoneItems(true);
  const relatedItems = allItems.filter((i) => i.id !== resolved.item.id).slice(0, 3);

  return <StudentZoneDetailPage item={resolved.item} relatedItems={relatedItems} />;
}
