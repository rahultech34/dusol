import { redirect } from "next/navigation";

export default async function UgProgramIdRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/admin/ug-programs/${id}/edit`);
}
