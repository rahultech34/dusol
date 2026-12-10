import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminFromRequest } from "@/lib/auth";
import { getNewsById, saveNews, deleteNews } from "@/lib/firestore-cms";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const news = await getNewsById(id);
  if (!news) {
    return NextResponse.json({ error: "News article not found" }, { status: 404 });
  }

  return NextResponse.json({ news });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  try {
    const existing = await getNewsById(id);
    if (!existing) {
      return NextResponse.json({ error: "News article not found" }, { status: 404 });
    }

    const body = await request.json();
    const result = await saveNews(body, id);
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    revalidatePath("/");
    revalidatePath("/news");
    if (existing.slug) {
      revalidatePath(`/news/${existing.slug}`);
    }
    if (result.slug && result.slug !== existing.slug) {
      revalidatePath(`/news/${result.slug}`);
    }

    return NextResponse.json({
      success: true,
      id: result.id,
      slug: result.slug,
    });
  } catch (error: unknown) {
    console.error("[News PUT API] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update news article" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await getNewsById(id);
  const result = await deleteNews(id);
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  revalidatePath("/");
  revalidatePath("/news");
  if (existing?.slug) {
    revalidatePath(`/news/${existing.slug}`);
  }

  return NextResponse.json({ success: true });
}
