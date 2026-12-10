import React from "react";
import { AdminLayoutWrapper } from "@/components/admin/AdminLayoutWrapper";
import { NewsForm } from "@/components/admin/NewsForm";

export default function NewNewsPage() {
  return (
    <AdminLayoutWrapper
      title="Publish DU SOL News"
      subtitle="Create admission notifications, exam date sheets, and official DU SOL updates"
    >
      <NewsForm />
    </AdminLayoutWrapper>
  );
}
