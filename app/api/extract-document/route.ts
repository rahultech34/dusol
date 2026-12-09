import { NextRequest, NextResponse } from "next/server";
import { getAdminFromRequest } from "@/lib/auth";
import mammoth from "mammoth";
import { parsePdfBuffer } from "@/lib/doc-import/pdf-parser";
import { sanitizePublicHtml } from "@/lib/sanitize";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function plainTextToHtml(text: string): string {
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks
    .map((block) => {
      const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length === 1 && lines[0].length < 85 && !/[.!?]$/.test(lines[0])) {
        return `<h2>${escapeHtml(lines[0])}</h2>`;
      }
      if (lines.every((l) => /^[-•*]\s+/.test(l))) {
        const items = lines.map((l) => `<li>${escapeHtml(l.replace(/^[-•*]\s+/, ""))}</li>`).join("");
        return `<ul>${items}</ul>`;
      }
      if (lines.every((l) => /^\d+[.)]\s+/.test(l))) {
        const items = lines.map((l) => `<li>${escapeHtml(l.replace(/^\d+[.)]\s+/, ""))}</li>`).join("");
        return `<ol>${items}</ol>`;
      }
      return `<p>${lines.map(escapeHtml).join("<br />")}</p>`;
    })
    .join("\n");
}

export async function POST(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No document file provided" }, { status: 400 });
    }

    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json({ error: "Document size must be under 15MB" }, { status: 400 });
    }

    const lowerName = file.name.toLowerCase();
    const buffer = Buffer.from(await file.arrayBuffer());
    let rawHtml = "";

    if (lowerName.endsWith(".docx") || lowerName.endsWith(".doc")) {
      const result = await mammoth.convertToHtml(
        { buffer },
        {
          styleMap: [
            "p[style-name='Heading 1'] => h1:fresh",
            "p[style-name='Heading 2'] => h2:fresh",
            "p[style-name='Heading 3'] => h3:fresh",
            "p[style-name='Title'] => h1:fresh",
          ],
        }
      );
      rawHtml = result.value || "";
    } else if (lowerName.endsWith(".pdf")) {
      const parsed = await parsePdfBuffer(buffer, file.name, file.size);
      rawHtml = parsed.htmlContent || "";
    } else if (lowerName.endsWith(".html") || lowerName.endsWith(".htm")) {
      rawHtml = buffer.toString("utf-8");
    } else if (lowerName.endsWith(".txt") || lowerName.endsWith(".md")) {
      rawHtml = plainTextToHtml(buffer.toString("utf-8"));
    } else {
      return NextResponse.json(
        { error: "Unsupported format. Upload .docx, .pdf, .txt, .md, or .html." },
        { status: 400 }
      );
    }

    const html = sanitizePublicHtml(rawHtml);
    if (!html || !html.trim()) {
      return NextResponse.json(
        { error: "No readable text content found in the document." },
        { status: 422 }
      );
    }

    const baseTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ").trim();
    return NextResponse.json({
      success: true,
      title: baseTitle,
      html,
    });
  } catch (error) {
    console.error("[Extract Document API] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to extract document" },
      { status: 500 }
    );
  }
}
