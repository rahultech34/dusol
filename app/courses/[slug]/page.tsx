import { notFound, permanentRedirect } from "next/navigation";
import { findProgramAnyType } from "@/lib/firestore-cms";
import { getCanonicalProgramPath } from "@/lib/url-mappings";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export const dynamic = "force-dynamic";

export default async function CourseRedirectPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  if (slug.toLowerCase() === "mba" && !isPreview) {
    permanentRedirect("/mba");
  }

  const program = await findProgramAnyType(slug, isPreview);
  if (!program) {
    notFound();
  }

  const canonicalPath = getCanonicalProgramPath(program);
  permanentRedirect(isPreview ? `${canonicalPath}?preview=true` : canonicalPath);
}
