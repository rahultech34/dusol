import React from "react";
import { notFound } from "next/navigation";
import { AdminLayoutWrapper } from "@/components/admin/AdminLayoutWrapper";
import { NewsForm } from "@/components/admin/NewsForm";
import { getNewsById } from "@/lib/firestore-cms";

export const dynamic = "force-dynamic";

export default async function EditNewsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const news = await getNewsById(id);

  if (!news) {
    notFound();
  }

  return (
    <AdminLayoutWrapper
      title="Edit News Article"
      subtitle={`Editing: ${news.title}`}
    >
      <NewsForm initialData={news} isEditing />
    </AdminLayoutWrapper>
  );
}
