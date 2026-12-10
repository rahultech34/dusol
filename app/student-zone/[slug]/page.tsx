import { notFound, permanentRedirect } from "next/navigation";
import { getStudentZoneItemBySlug } from "@/lib/firestore-cms";
import { getCanonicalStudentZonePath } from "@/lib/url-mappings";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export const dynamic = "force-dynamic";

export default async function StudentZoneRedirectPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  const item = await getStudentZoneItemBySlug(slug, isPreview);
  if (!item) {
    notFound();
  }

  const canonicalPath = getCanonicalStudentZonePath(item);
  permanentRedirect(isPreview ? `${canonicalPath}?preview=true` : canonicalPath);
}
