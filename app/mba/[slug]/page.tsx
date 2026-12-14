import React, { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { getProgramBySlug } from "@/lib/firestore-cms";
import { getCanonicalProgramPath } from "@/lib/url-mappings";
import { ProgramDetailPage } from "@/components/public/ProgramDetailPage";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export const dynamic = "force-dynamic";

const getCachedMbaProgram = cache(async (slug: string, isPreview: boolean) => {
  return getProgramBySlug("mba", slug, isPreview);
});

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  const program = await getCachedMbaProgram(slug, isPreview);
  if (!program) {
    return {
      title: "MBA Specialization Not Found | DU SOL",
    };
  }

  const canonicalPath = getCanonicalProgramPath(program);
  const title = program.seoTitle || `${program.name} | DU SOL MBA 2026`;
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

export default async function MBASpecializationDetailPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  const program = await getCachedMbaProgram(slug, isPreview);
  if (!program) {
    notFound();
  }

  const canonicalPath = getCanonicalProgramPath(program);
  if (!isPreview && `/mba/${slug}` !== canonicalPath) {
    permanentRedirect(canonicalPath);
  }

  return <ProgramDetailPage program={program} />;
}
