"use client";

import React from "react";
import { BlogForm } from "./BlogForm";
import type { NewsArticle } from "@/lib/types";

interface NewsFormProps {
  initialData?: NewsArticle | null;
  isEditing?: boolean;
}

export function NewsForm({ initialData, isEditing = false }: NewsFormProps) {
  return <BlogForm initialData={initialData} isEditing={isEditing} mode="news" />;
}
