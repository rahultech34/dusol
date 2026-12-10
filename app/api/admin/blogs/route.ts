import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminFromRequest } from "@/lib/auth";
import { getAllBlogs, saveBlog } from "@/lib/firestore-cms";

export async function GET(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const blogs = await getAllBlogs(false);
  return NextResponse.json({ blogs });
}

export async function POST(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body.title || !String(body.title).trim()) {
      return NextResponse.json({ error: "Blog title is required" }, { status: 400 });
    }

    const result = await saveBlog(
      {
        ...body,
        author: String(body.author || admin.name || "DU SOL Editorial Team").trim(),
      },
      body.id
    );
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    revalidatePath("/blogs");
    if (result.slug) {
      revalidatePath(`/blogs/${result.slug}`);
    }

    return NextResponse.json({
      success: true,
      id: result.id,
      slug: result.slug,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save blog" },
      { status: 500 }
    );
  }
}
