import { NextRequest, NextResponse } from "next/server";
import { getAdminFromRequest } from "@/lib/auth";
import { getSiteSettings, saveSiteSettings } from "@/lib/firestore-cms";

export async function GET(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const settings = await getSiteSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("GET settings error:", error);
    return NextResponse.json({ error: "Failed to load site settings" }, { status: 500 });
  }
}

async function handleSave(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = await saveSiteSettings(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error || "Failed to save settings" }, { status: 500 });
    }

    return NextResponse.json({ success: true, settings: result.settings });
  } catch (error) {
    console.error("Save settings error:", error);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}

export const POST = handleSave;
export const PUT = handleSave;
