import { redirect } from "next/navigation";

export default async function AdminNewsIdRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/admin/news/${id}/edit`);
}
