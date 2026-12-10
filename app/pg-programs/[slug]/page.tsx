import { notFound, permanentRedirect } from "next/navigation";
import { getProgramBySlug } from "@/lib/firestore-cms";
import { getCanonicalProgramPath } from "@/lib/url-mappings";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export const dynamic = "force-dynamic";

export default async function PGProgramRedirectPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  const program = await getProgramBySlug("pg", slug, isPreview);
  if (!program) {
    notFound();
  }

  const canonicalPath = getCanonicalProgramPath(program);
  permanentRedirect(isPreview ? `${canonicalPath}?preview=true` : canonicalPath);
}
