import { NextRequest, NextResponse } from "next/server";
import { getAdminFromRequest } from "@/lib/auth";
import { getMediaList } from "@/lib/firestore-cms";
import { deleteMediaFile } from "@/lib/media-storage";
import { getDb } from "@/lib/firebase-admin";

export async function GET(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const media = await getMediaList();
    return NextResponse.json({ media });
  } catch (error) {
    console.error("[Media API] Error:", error);
    return NextResponse.json({ error: "Failed to fetch media library" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Media ID or filename is required" }, { status: 400 });
  }

  const db = getDb();
  let filename = id;
  if (db) {
    try {
      const doc = await db.collection("media").doc(id).get();
      if (doc.exists) {
        const data = doc.data();
        filename = (data?.filename || data?.fileName || id) as string;
      }
      await db.collection("media").doc(id).delete();
    } catch {}
  }

  await deleteMediaFile(filename);
  return NextResponse.json({ success: true });
}
