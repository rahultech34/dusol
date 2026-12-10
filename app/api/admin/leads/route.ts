import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getLeads, updateLeadStatus, deleteLead } from "@/lib/firestore-cms";
import { getDb } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dbConnected = Boolean(getDb());
  const search = request.nextUrl.searchParams.get("search") || "";
  const course = request.nextUrl.searchParams.get("course") || "";

  const leads = await getLeads({ limit: 500, search, course });

  const stats = {
    total: leads.length,
    synced: leads.filter((l) => l.crm_status === "synced").length,
    failed: leads.filter((l) => l.crm_status === "failed").length,
    pending: leads.filter((l) => l.crm_status === "pending").length,
  };

  return NextResponse.json({ leads, stats, dbConnected });
}

export async function PATCH(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, status, notes } = body;
    if (!id || !["new", "contacted", "in-progress", "enrolled", "closed"].includes(status)) {
      return NextResponse.json({ error: "Valid lead id and status are required" }, { status: 400 });
    }

    const result = await updateLeadStatus(id, status, typeof notes === "string" ? notes : undefined);
    if (!result.success) {
      return NextResponse.json({ error: result.error || "Failed to update lead status" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update lead";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Lead id is required" }, { status: 400 });
  }

  const result = await deleteLead(id);
  if (!result.success) {
    return NextResponse.json({ error: result.error || "Failed to delete lead" }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
