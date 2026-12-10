import { NextRequest, NextResponse } from "next/server";
import { readMediaFile, inferMimeType } from "@/lib/media-storage";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params;
    const media = await readMediaFile(decodeURIComponent(filename));
    if (!media) {
      return new NextResponse("File Not Found", { status: 404 });
    }

    const mimeType = media.mimeType || inferMimeType(filename);
    const buffer = media.buffer;
    const totalLength = buffer.length;
    const rangeHeader = request.headers.get("range");
    const isSvg = mimeType === "image/svg+xml";

    const baseHeaders: Record<string, string> = {
      "Content-Type": mimeType,
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      ...(isSvg ? { "Content-Security-Policy": "sandbox" } : {}),
    };

    if (rangeHeader) {
      const match = rangeHeader.match(/bytes=(\d*)-(\d*)/);
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(parseInt(match[2], 10), totalLength - 1) : totalLength - 1;
        if (start >= 0 && start <= end && end < totalLength) {
          const chunk = buffer.subarray(start, end + 1);
          return new NextResponse(new Uint8Array(chunk), {
            status: 206,
            headers: {
              ...baseHeaders,
              "Content-Range": `bytes ${start}-${end}/${totalLength}`,
              "Content-Length": String(chunk.length),
            },
          });
        }
      }
    }

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        ...baseHeaders,
        "Content-Length": String(totalLength),
      },
    });
  } catch (error) {
    console.error("[API Uploads Route] Error:", error);
    return new NextResponse("Server Error", { status: 500 });
  }
}
