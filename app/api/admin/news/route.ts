import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminFromRequest } from "@/lib/auth";
import { getAllNews, saveNews } from "@/lib/firestore-cms";

export async function GET(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const news = await getAllNews(false);
    return NextResponse.json({ news });
  } catch (error) {
    console.error("[News GET API] Error:", error);
    return NextResponse.json({ error: "Failed to load news articles" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "News title is required" }, { status: 400 });
    }

    const result = await saveNews(
      {
        ...body,
        title,
        author: String(body.author || admin.name || "DU SOL Editorial Desk").trim(),
      },
      body.id
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    revalidatePath("/");
    revalidatePath("/news");
    if (result.slug) {
      revalidatePath(`/news/${result.slug}`);
    }

    return NextResponse.json(
      { success: true, id: result.id, slug: result.slug },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("[News POST API] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save news article" },
      { status: 500 }
    );
  }
}
