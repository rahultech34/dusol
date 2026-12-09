import { redirect } from "next/navigation";

export default async function MbaSpecializationIdRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/admin/mba-specializations/${id}/edit`);
}
