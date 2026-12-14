import React, { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { findProgramAnyType, getStudentZoneItemBySlug } from "@/lib/firestore-cms";
import {
  STUDENT_ZONE_CANONICAL_SLUGS,
  getCanonicalProgramPath,
} from "@/lib/url-mappings";
import { ProgramDetailPage } from "@/components/public/ProgramDetailPage";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export const dynamic = "force-dynamic";

type ResolvedRootPage =
  | { kind: "program"; program: NonNullable<Awaited<ReturnType<typeof findProgramAnyType>>> }
  | null;

const resolveRootSlug = cache(async (slug: string, isPreview: boolean): Promise<ResolvedRootPage> => {
  const clean = slug.toLowerCase().trim();

  if (
    clean === "mba" ||
    clean === "student-zone" ||
    STUDENT_ZONE_CANONICAL_SLUGS[clean] ||
    (await getStudentZoneItemBySlug(clean, isPreview))
  ) {
    return null;
  }

  const program = await findProgramAnyType(clean, isPreview);
  if (program && program.type !== "mba") {
    return { kind: "program", program };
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

  return { title: "Page Not Found | DU SOL" };
}

export default async function RootSlugPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  const resolved = await resolveRootSlug(slug, isPreview);
  if (!resolved) {
    notFound();
  }

  const canonicalPath = getCanonicalProgramPath(resolved.program);
  if (!isPreview && `/${slug}` !== canonicalPath) {
    permanentRedirect(canonicalPath);
  }
  return <ProgramDetailPage program={resolved.program} />;
}
