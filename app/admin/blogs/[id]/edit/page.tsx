import React from "react";
import { notFound } from "next/navigation";
import { AdminLayoutWrapper } from "@/components/admin/AdminLayoutWrapper";
import { BlogForm } from "@/components/admin/BlogForm";
import { getBlogById } from "@/lib/firestore-cms";

export const dynamic = "force-dynamic";

export default async function EditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const blog = await getBlogById(id);

  if (!blog) {
    notFound();
  }

  return (
    <AdminLayoutWrapper
      title="Edit Article"
      subtitle={`Editing: ${blog.title}`}
    >
      <BlogForm initialData={blog} isEditing mode="blog" />
    </AdminLayoutWrapper>
  );
}
