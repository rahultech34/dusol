import React from "react";
import { AdminLayoutWrapper } from "@/components/admin/AdminLayoutWrapper";
import { BlogForm } from "@/components/admin/BlogForm";

export default function NewBlogPage() {
  return (
    <AdminLayoutWrapper
      title="Write New Article"
      subtitle="Create rich multi-section guides, videos, FAQs, and SEO blogs for DU SOL"
    >
      <BlogForm mode="blog" />
    </AdminLayoutWrapper>
  );
}
