import { NextRequest, NextResponse } from "next/server";
import { getAdminFromRequest } from "@/lib/auth";
import { getDb } from "@/lib/firebase-admin";
import { saveMediaFile, sanitizeUploadFilename, inferMimeType } from "@/lib/media-storage";
import { validateVideoFile } from "@/lib/blog-media";

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_PDF_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const rawMime = file.type || inferMimeType(file.name);
    const isImage = ALLOWED_IMAGE_TYPES.includes(rawMime) || rawMime.startsWith("image/");
    const isPdf = rawMime === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isVideo =
      rawMime.startsWith("video/") || /\.(mp4|webm|ogg|ogv|mov|m4v)$/i.test(file.name);

    if (!isImage && !isPdf && !isVideo) {
      return NextResponse.json(
        { error: "Unsupported file type. Upload images, PDFs, or MP4/WebM/OGG/MOV videos." },
        { status: 400 }
      );
    }

    if (isImage && file.size > MAX_IMAGE_SIZE) {
      return NextResponse.json(
        { error: "Image file size exceeds 5MB limit." },
        { status: 400 }
      );
    }

    if (isPdf && file.size > MAX_PDF_SIZE) {
      return NextResponse.json(
        { error: "PDF file size exceeds 10MB limit." },
        { status: 400 }
      );
    }

    if (isVideo) {
      const videoError = validateVideoFile(file);
      if (videoError) {
        return NextResponse.json(
          { error: videoError },
          { status: 400 }
        );
      }
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const safeFilename = sanitizeUploadFilename(file.name.replace(/[^a-zA-Z0-9._-]/g, "_")) || "asset";
    const timestamp = Date.now();
    const uniqueFileName = `${timestamp}-${safeFilename}`;
    const mimeType = file.type || inferMimeType(uniqueFileName);

    await saveMediaFile(uniqueFileName, mimeType, buffer);
    const db = getDb();
    const storageMode = db ? "firestore+disk" : "disk";
    const publicUrl = `/uploads/${uniqueFileName}`;
    const now = new Date().toISOString();

    const mediaDoc = {
      name: file.name,
      filename: uniqueFileName,
      fileName: uniqueFileName,
      originalName: file.name,
      url: publicUrl,
      mimeType,
      type: mimeType,
      size: file.size,
      storage: storageMode,
      uploadedBy: admin.email,
      uploadedAt: now,
      createdAt: now,
    };

    if (db) {
      await db.collection("media").doc(uniqueFileName).set(mediaDoc, { merge: true });
    }

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: uniqueFileName,
      size: file.size,
      media: {
        id: uniqueFileName,
        ...mediaDoc,
      },
    });
  } catch (error: unknown) {
    console.error("[Upload API] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to upload file" },
      { status: 500 }
    );
  }
}
