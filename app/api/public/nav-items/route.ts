import { NextResponse } from "next/server";
import { getAllPrograms } from "@/lib/firestore-cms";
import {
  BACHELOR_PROGRAMS,
  MASTER_PROGRAMS,
  CourseItem,
} from "@/components/navbar/nav-data";
import { getCanonicalProgramPath } from "@/lib/url-mappings";

export const dynamic = "force-dynamic";

// In-memory server cache to avoid repeated Firestore queries on every single request
let serverCache: {
  data: {
    bachelor: CourseItem[];
    master: CourseItem[];
  };
  timestamp: number;
} | null = null;

const CACHE_TTL_MS = 60 * 1000; // 60 seconds

export async function GET(request: Request) {
  const url = new URL(request.url);
  const forceRefresh = url.searchParams.get("refresh") === "true";

  if (!forceRefresh && serverCache && Date.now() - serverCache.timestamp < CACHE_TTL_MS) {
    return NextResponse.json(
      { success: true, data: serverCache.data },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  }

  try {
    const [ugList, pgList] = await Promise.all([
      getAllPrograms("ug", true),
      getAllPrograms("pg", true),
    ]);

    // Map UG Programs or fallback to defaults
    const bachelor: CourseItem[] =
      ugList.length > 0
        ? ugList.map((p) => ({
            id: p.id || p.slug,
            name: p.name,
            href: getCanonicalProgramPath(p),
          }))
        : (serverCache?.data.bachelor || BACHELOR_PROGRAMS);

    // Map PG Programs or fallback to defaults
    const master: CourseItem[] =
      pgList.length > 0
        ? pgList.map((p) => ({
            id: p.id || p.slug,
            name: p.name,
            href: getCanonicalProgramPath(p),
          }))
        : (serverCache?.data.master || MASTER_PROGRAMS);

    const data = { bachelor, master };
    serverCache = {
      data,
      timestamp: Date.now(),
    };

    return NextResponse.json(
      {
        success: true,
        data,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch {
    // Graceful fallback without crashing or throwing
    return NextResponse.json({
      success: true,
      data: serverCache?.data || {
        bachelor: BACHELOR_PROGRAMS,
        master: MASTER_PROGRAMS,
      },
    });
  }
}
