import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminFromRequest } from "@/lib/auth";
import { getBlogById, saveBlog, deleteBlog } from "@/lib/firestore-cms";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const blog = await getBlogById(id);
  if (!blog) {
    return NextResponse.json({ error: "Blog not found" }, { status: 404 });
  }

  return NextResponse.json({ blog });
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
    const existing = await getBlogById(id);
    if (!existing) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    const body = await request.json();
    const result = await saveBlog(body, id);
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    revalidatePath("/blogs");
    if (existing.slug) {
      revalidatePath(`/blogs/${existing.slug}`);
    }
    if (result.slug && result.slug !== existing.slug) {
      revalidatePath(`/blogs/${result.slug}`);
    }

    return NextResponse.json({
      success: true,
      id: result.id,
      slug: result.slug,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update blog" },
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
  const existing = await getBlogById(id);
  const result = await deleteBlog(id);
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  revalidatePath("/blogs");
  if (existing?.slug) {
    revalidatePath(`/blogs/${existing.slug}`);
  }

  return NextResponse.json({ success: true });
}
