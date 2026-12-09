import { redirect } from "next/navigation";

export default async function StudentZoneIdRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/admin/student-zone/${id}/edit`);
}
