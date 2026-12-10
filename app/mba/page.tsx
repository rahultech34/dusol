import React from "react";
import type { Metadata } from "next";
import { ProgramDirectoryPage } from "@/components/public/ProgramDirectoryPage";
import { getAllPrograms } from "@/lib/firestore-cms";

export const metadata: Metadata = {
  title: "MBA Specializations 2026 | DU SOL School of Open Learning",
  description:
    "Explore AICTE and UGC-DEB approved DU SOL MBA specializations in Information Technology, Business Analytics, Marketing, Finance, Rural, Retail, Project, Hospital, and International Trade Management.",
  alternates: {
    canonical: "/mba",
  },
};

export const dynamic = "force-dynamic";

export default async function PublicMBASpecializationsPage() {
  const programs = await getAllPrograms("mba", true);
  return <ProgramDirectoryPage type="mba" programs={programs} />;
}
