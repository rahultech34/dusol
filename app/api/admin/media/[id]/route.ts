import { NextRequest, NextResponse } from "next/server";
import { getAdminFromRequest } from "@/lib/auth";
import { getDb } from "@/lib/firebase-admin";
import { deleteMediaFile } from "@/lib/media-storage";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  let filename = decodedId;

  const db = getDb();
  if (db) {
    try {
      const doc = await db.collection("media").doc(decodedId).get();
      if (doc.exists) {
        const data = doc.data();
        filename = (data?.filename || data?.fileName || decodedId) as string;
      }
      await db.collection("media").doc(decodedId).delete();
    } catch (error) {
      console.error("[Media Delete API] Error:", error);
    }
  }

  await deleteMediaFile(filename);
  return NextResponse.json({ success: true });
}
