import { redirect } from "next/navigation";

export default async function PgProgramIdRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/admin/pg-programs/${id}/edit`);
}
