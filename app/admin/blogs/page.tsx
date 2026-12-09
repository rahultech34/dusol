import React from "react";
import { BlogListPage } from "@/components/admin/BlogListPage";

export const dynamic = "force-dynamic";

export default function AdminBlogsPage() {
  return <BlogListPage mode="blog" />;
}
