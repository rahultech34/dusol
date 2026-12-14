import { getDb, getFirebaseProjectId } from "./firebase-admin";
import type { Query, QueryDocumentSnapshot } from "firebase-admin/firestore";
import fs from "fs/promises";
import path from "path";
import {
  Blog,
  NewsArticle,
  Program,
  Category,
  StudentZoneItem,
  DashboardStats,
  Lead,
  SiteSettings,
  MediaItem,
} from "./types";
import {
  sanitizePublicHtml,
  sanitizeSafeUrl,
  sanitizeSchemaMarkup,
} from "./sanitize";
import { slugify as cleanSlugify } from "./slug";
import {
  getDefaultPrograms,
  getDefaultProgramBySlug,
  getDefaultProgramById,
  ACRONYM_MAP,
} from "./default-programs";
import {
  getDefaultStudentZoneItems,
  getDefaultStudentZoneItemBySlug,
} from "./default-student-zone";
import {
  getCanonicalProgramSlug,
  getCanonicalStudentZoneSlug,
  getStudentZoneCandidateSlugs,
} from "./url-mappings";
import slugify from "slugify";
async function ensureDynamic() {
  // standard dynamic lifecycle
}

// Helper to ensure clean, URL-safe unique slugs
export function generateSlug(text: string): string {
  return slugify(text, {
    lower: true,
    strict: true,
    trim: true,
  });
}

let lastQuotaWarningTime = 0;
const QUOTA_WARNING_COOLDOWN_MS = 60 * 1000;

export function handleFirestoreError(context: string, error: unknown) {
  const errObj = error as { code?: number; message?: string; details?: string } | null;
  const isQuotaExceeded =
    errObj?.code === 8 ||
    errObj?.message?.includes("RESOURCE_EXHAUSTED") ||
    errObj?.details?.includes("Quota exceeded");

  if (isQuotaExceeded) {
    const now = Date.now();
    if (now - lastQuotaWarningTime > QUOTA_WARNING_COOLDOWN_MS) {
      lastQuotaWarningTime = now;
      console.warn(
        `[Firestore Notice] Quota exceeded on Firebase Spark plan (${context}). Serving cached/fallback data. (Switch to Blaze plan to lift limit)`
      );
    }
  } else {
    console.error(`[${context}] Error:`, error);
  }
}

// ---------------- BLOGS & NEWS ----------------

function docToArticle(docId: string, data: Record<string, unknown>, defaultAuthor = "DU SOL Editorial Team"): Blog {
  const coverImage = sanitizeSafeUrl((data.coverImage as string) || (data.featuredImage as string) || "") || "";
  const featuredImage = sanitizeSafeUrl((data.featuredImage as string) || (data.coverImage as string) || "") || "";
  const seoTitle = (data.metaTitle as string) || (data.seoTitle as string) || undefined;
  const seoDescription = (data.metaDescription as string) || (data.seoDescription as string) || undefined;
  const seoKeywords = (data.metaKeywords as string) || (data.seoKeywords as string) || undefined;

  return {
    id: docId,
    title: (data.title as string) || "",
    slug: (data.slug as string) || docId,
    excerpt: (data.excerpt as string) || "",
    content: (data.content as string) || "",
    sections: Array.isArray(data.sections) ? (data.sections as Blog["sections"]) : undefined,
    featuredImage,
    coverImage,
    coverImageAlt: (data.coverImageAlt as string) || "",
    headerBgImage: sanitizeSafeUrl(data.headerBgImage as string) || "",
    headerBgAlt: (data.headerBgAlt as string) || "",
    headerFgImage: sanitizeSafeUrl(data.headerFgImage as string) || "",
    headerFgAlt: (data.headerFgAlt as string) || "",
    contentImages: Array.isArray(data.contentImages) ? (data.contentImages as Blog["contentImages"]) : [],
    youtubeVideos: Array.isArray(data.youtubeVideos) ? (data.youtubeVideos as Blog["youtubeVideos"]) : [],
    uploadedVideos: Array.isArray(data.uploadedVideos) ? (data.uploadedVideos as Blog["uploadedVideos"]) : [],
    faqs: Array.isArray(data.faqs) ? (data.faqs as Blog["faqs"]) : [],
    customFormHtml: (data.customFormHtml as string) || "",
    googleFormUrl: sanitizeSafeUrl(data.googleFormUrl as string) || "",
    author: (data.author as string) || defaultAuthor,
    category: (data.category as string) || "General",
    readTime: (data.readTime as string) || undefined,
    tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
    status: (data.status as Blog["status"]) || (data.isPublished === false ? "draft" : "published"),
    displayOrder:
      typeof data.displayOrder === "number" && Number.isFinite(data.displayOrder)
        ? data.displayOrder
        : undefined,
    scheduledDate: data.scheduledDate as string | undefined,
    publishedAt: (data.publishedAt as string) || (data.createdAt as string),
    createdAt: (data.createdAt as string) || new Date().toISOString(),
    updatedAt: (data.updatedAt as string) || new Date().toISOString(),
    seoTitle,
    seoDescription,
    seoKeywords,
    metaTitle: seoTitle,
    metaDescription: seoDescription,
    metaKeywords: seoKeywords,
    canonicalUrl: sanitizeSafeUrl(data.canonicalUrl as string) || "",
    redirectType:
      data.redirectType === "301" || data.redirectType === "302" ? data.redirectType : "none",
    redirectUrl: sanitizeSafeUrl(data.redirectUrl as string) || "",
    urlRedirects: Array.isArray(data.urlRedirects) ? (data.urlRedirects as Blog["urlRedirects"]) : [],
    ogImage: (data.ogImage as string) || coverImage || undefined,
    schemaMarkup: (data.schemaMarkup as string) || (data.schema as string) || "",
  };
}

function sortArticles(list: Blog[]): Blog[] {
  return [...list].sort((a, b) => {
    const aHasOrder = typeof a.displayOrder === "number" && Number.isFinite(a.displayOrder);
    const bHasOrder = typeof b.displayOrder === "number" && Number.isFinite(b.displayOrder);
    if (aHasOrder && bHasOrder && a.displayOrder !== b.displayOrder) {
      return (a.displayOrder as number) - (b.displayOrder as number);
    }
    if (aHasOrder !== bHasOrder) {
      return aHasOrder ? -1 : 1;
    }
    return new Date(b.createdAt || b.updatedAt).getTime() - new Date(a.createdAt || a.updatedAt).getTime();
  });
}

async function getAllFromArticleCollection(
  collectionName: "blogs" | "news",
  onlyPublished = false
): Promise<Blog[]> {
  await ensureDynamic();
  const db = getDb();
  if (!db) return [];
  try {
    let query: Query = db.collection(collectionName);
    if (onlyPublished) {
      query = query.where("status", "==", "published");
    }
    const snapshot = await query.get();
    const list: Blog[] = [];

    snapshot.forEach((doc: QueryDocumentSnapshot) => {
      list.push(docToArticle(doc.id, doc.data()));
    });

    return sortArticles(list);
  } catch (error) {
    handleFirestoreError(`getAll${collectionName}`, error);
    return [];
  }
}

async function getArticleByIdFromCollection(
  collectionName: "blogs" | "news",
  id: string
): Promise<Blog | null> {
  await ensureDynamic();
  const db = getDb();
  if (!db) return null;
  try {
    const doc = await db.collection(collectionName).doc(id).get();
    if (doc.exists) {
      return docToArticle(doc.id, doc.data()!);
    }
    const slugSnap = await db.collection(collectionName).where("slug", "==", id).limit(1).get();
    if (!slugSnap.empty) {
      const found = slugSnap.docs[0];
      return docToArticle(found.id, found.data());
    }
    return null;
  } catch (error) {
    console.error(`[get${collectionName}ById] Error:`, error);
    return null;
  }
}

async function getArticleBySlugFromCollection(
  collectionName: "blogs" | "news",
  slug: string,
  allowDraft = false
): Promise<Blog | null> {
  await ensureDynamic();
  const db = getDb();
  if (!db) return null;
  try {
    const clean = slug.toLowerCase().trim();
    const snapshot = await db.collection(collectionName).where("slug", "==", clean).limit(1).get();
    if (snapshot.empty) {
      const byId = await db.collection(collectionName).doc(slug).get();
      if (!byId.exists) return null;
      const data = byId.data()!;
      if (!allowDraft && data.status !== "published" && data.isPublished === false) return null;
      return docToArticle(byId.id, data);
    }

    const doc = snapshot.docs[0];
    const data = doc.data();
    if (!allowDraft && data.status !== "published" && data.isPublished === false) {
      return null;
    }

    return docToArticle(doc.id, data);
  } catch (error) {
    console.error(`[get${collectionName}BySlug] Error:`, error);
    return null;
  }
}

async function getArticleRedirectFromCollection(
  collectionName: "blogs" | "news",
  prefix: "blogs" | "news",
  slug: string
): Promise<{ to: string; type: "301" | "302" } | null> {
  const all = await getAllFromArticleCollection(collectionName, false);
  const cleanSlug = slug.toLowerCase().trim().replace(/^\/+|\/+$/g, "");
  const cleanWithPrefix = `${prefix}/${cleanSlug}`;

  for (const item of all) {
    if (!Array.isArray(item.urlRedirects)) continue;
    for (const rule of item.urlRedirects) {
      const fromNorm = (rule.from || "").toLowerCase().trim().replace(/^\/+|\/+$/g, "");
      if (!fromNorm || !rule.to?.trim()) continue;
      if (fromNorm === cleanSlug || fromNorm === cleanWithPrefix) {
        const rawTo = rule.to.trim();
        const safeTo = rawTo.startsWith("http")
          ? sanitizeSafeUrl(rawTo)
          : rawTo.startsWith("/")
            ? rawTo
            : `/${prefix}/${cleanSlugify(rawTo)}`;
        if (safeTo) {
          return {
            to: safeTo,
            type: item.redirectType === "302" ? "302" : "301",
          };
        }
      }
    }
  }
  return null;
}

async function saveArticleToCollection(
  collectionName: "blogs" | "news",
  articleData: Partial<Blog> & { title: string },
  id?: string
): Promise<{ success: boolean; id?: string; slug?: string; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database not connected" };

  try {
    const slug = articleData.slug ? generateSlug(articleData.slug) : generateSlug(articleData.title);
    if (!slug) {
      return { success: false, error: "A valid URL slug is required." };
    }

    const slugQuery = await db.collection(collectionName).where("slug", "==", slug).get();
    const existingWithSlug = slugQuery.docs.find((d) => (id ? d.id !== id : true));
    if (existingWithSlug) {
      return {
        success: false,
        error: `An item with slug '${slug}' already exists. Please choose a different title or slug.`,
      };
    }

    const now = new Date().toISOString();
    const docId = id || slug || db.collection(collectionName).doc().id;
    const existingDoc = id ? await db.collection(collectionName).doc(id).get() : null;
    const existingData = existingDoc?.exists ? existingDoc.data() : null;

    const resolvedCover =
      sanitizeSafeUrl(articleData.coverImage || articleData.featuredImage || "") || "";
    const resolvedMetaTitle = (articleData.metaTitle || articleData.seoTitle || articleData.title).trim();
    const resolvedMetaDesc = (articleData.metaDescription || articleData.seoDescription || articleData.excerpt || "").trim();
    const resolvedMetaKeywords = (articleData.metaKeywords || articleData.seoKeywords || "").trim();

    const parsedOrder =
      articleData.displayOrder !== undefined &&
      articleData.displayOrder !== null &&
      String(articleData.displayOrder).trim() !== "" &&
      Number.isFinite(Number(articleData.displayOrder))
        ? Number(articleData.displayOrder)
        : undefined;

    const sanitizedSections = Array.isArray(articleData.sections)
      ? articleData.sections.map((s) => ({
          id: s.id,
          content: s.content ? sanitizePublicHtml(s.content) : "",
          spacing: Number.isFinite(Number(s.spacing)) ? Number(s.spacing) : 64,
          innerSpacing: Number.isFinite(Number(s.innerSpacing)) ? Number(s.innerSpacing) : 16,
        }))
      : undefined;

    const sanitizedContent = articleData.content
      ? sanitizePublicHtml(articleData.content)
      : "";

    const dataToSave: Record<string, unknown> = {
      title: articleData.title.trim(),
      slug,
      excerpt: (articleData.excerpt || "").trim(),
      content: sanitizedContent,
      ...(sanitizedSections ? { sections: sanitizedSections } : {}),
      featuredImage: resolvedCover,
      coverImage: resolvedCover,
      coverImageAlt: (articleData.coverImageAlt || "").trim(),
      headerBgImage: sanitizeSafeUrl(articleData.headerBgImage || "") || "",
      headerBgAlt: (articleData.headerBgAlt || "").trim(),
      headerFgImage: sanitizeSafeUrl(articleData.headerFgImage || "") || "",
      headerFgAlt: (articleData.headerFgAlt || "").trim(),
      contentImages: Array.isArray(articleData.contentImages)
        ? articleData.contentImages
            .map((img) => ({
              ...(img.id ? { id: img.id } : {}),
              url: sanitizeSafeUrl(img.url) || "",
              alt: img.alt?.trim() || "",
            }))
            .filter((img) => Boolean(img.url))
        : [],
      youtubeVideos: Array.isArray(articleData.youtubeVideos)
        ? articleData.youtubeVideos
            .map((v) => ({
              ...(v.id ? { id: v.id } : {}),
              url: sanitizeSafeUrl(v.url) || "",
              title: v.title?.trim() || "",
            }))
            .filter((v) => Boolean(v.url))
        : [],
      uploadedVideos: Array.isArray(articleData.uploadedVideos)
        ? articleData.uploadedVideos
            .map((v) => ({
              ...(v.id ? { id: v.id } : {}),
              url: sanitizeSafeUrl(v.url) || "",
              alt: v.alt?.trim() || "",
              ...(v.name ? { name: v.name } : {}),
              ...(v.mimeType ? { mimeType: v.mimeType } : {}),
            }))
            .filter((v) => Boolean(v.url))
        : [],
      faqs: Array.isArray(articleData.faqs)
        ? articleData.faqs
            .map((f) => ({
              question: f.question?.trim() || "",
              answer: f.answer?.trim() || "",
            }))
            .filter((f) => Boolean(f.question && f.answer))
        : [],
      customFormHtml: articleData.customFormHtml
        ? sanitizePublicHtml(articleData.customFormHtml)
        : "",
      googleFormUrl: sanitizeSafeUrl(articleData.googleFormUrl || "") || "",
      author: (articleData.author || "DU SOL Editorial Team").trim(),
      category: (articleData.category || "Admissions").trim(),
      readTime: (articleData.readTime || "").trim(),
      tags: Array.isArray(articleData.tags) ? articleData.tags.filter(Boolean) : [],
      status: articleData.status || "published",
      scheduledDate: articleData.status === "scheduled" ? articleData.scheduledDate || null : null,
      seoTitle: resolvedMetaTitle,
      seoDescription: resolvedMetaDesc,
      seoKeywords: resolvedMetaKeywords,
      metaTitle: resolvedMetaTitle,
      metaDescription: resolvedMetaDesc,
      metaKeywords: resolvedMetaKeywords,
      canonicalUrl: sanitizeSafeUrl(articleData.canonicalUrl || "") || "",
      redirectType:
        articleData.redirectType === "301" || articleData.redirectType === "302"
          ? articleData.redirectType
          : "none",
      redirectUrl:
        articleData.redirectType === "301" || articleData.redirectType === "302"
          ? sanitizeSafeUrl(articleData.redirectUrl || "") || ""
          : "",
      urlRedirects: Array.isArray(articleData.urlRedirects)
        ? articleData.urlRedirects
            .map((r) => ({
              from: r.from?.trim() || "",
              to: r.to?.trim() || "",
            }))
            .filter((r) => Boolean(r.from && r.to))
        : [],
      ogImage: resolvedCover || articleData.ogImage || "",
      schemaMarkup: articleData.schemaMarkup
        ? sanitizeSchemaMarkup(articleData.schemaMarkup) || articleData.schemaMarkup
        : "",
      updatedAt: now,
      createdAt: articleData.createdAt || existingData?.createdAt || now,
      publishedAt:
        articleData.status === "published"
          ? articleData.publishedAt || existingData?.publishedAt || now
          : articleData.publishedAt || existingData?.publishedAt || null,
      isPublished: articleData.status === "published",
    };

    if (parsedOrder !== undefined) {
      dataToSave.displayOrder = parsedOrder;
    }

    await db.collection(collectionName).doc(docId).set(dataToSave, { merge: true });
    return { success: true, id: docId, slug };
  } catch (error: unknown) {
    console.error(`[save${collectionName}] Error:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : `Failed to save ${collectionName} item`,
    };
  }
}

export async function getAllBlogs(onlyPublished = false): Promise<Blog[]> {
  return getAllFromArticleCollection("blogs", onlyPublished);
}

export async function getBlogById(id: string): Promise<Blog | null> {
  return getArticleByIdFromCollection("blogs", id);
}

export async function getBlogBySlug(slug: string, allowDraft = false): Promise<Blog | null> {
  return getArticleBySlugFromCollection("blogs", slug, allowDraft);
}

export async function getBlogRedirectBySlug(
  slug: string
): Promise<{ to: string; type: "301" | "302" } | null> {
  return getArticleRedirectFromCollection("blogs", "blogs", slug);
}

export async function saveBlog(
  blogData: Partial<Blog> & { title: string },
  id?: string
): Promise<{ success: boolean; id?: string; slug?: string; error?: string }> {
  return saveArticleToCollection("blogs", blogData, id);
}

export async function deleteBlog(id: string): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database not connected" };
  try {
    await db.collection("blogs").doc(id).delete();
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Failed to delete blog" };
  }
}

// ---------------- NEWS ----------------

export async function getAllNews(onlyPublished = false): Promise<NewsArticle[]> {
  return getAllFromArticleCollection("news", onlyPublished);
}

export async function getNewsById(id: string): Promise<NewsArticle | null> {
  return getArticleByIdFromCollection("news", id);
}

export async function getNewsBySlug(slug: string, allowDraft = false): Promise<NewsArticle | null> {
  return getArticleBySlugFromCollection("news", slug, allowDraft);
}

export async function getNewsRedirectBySlug(
  slug: string
): Promise<{ to: string; type: "301" | "302" } | null> {
  return getArticleRedirectFromCollection("news", "news", slug);
}

export async function saveNews(
  newsData: Partial<NewsArticle> & { title: string },
  id?: string
): Promise<{ success: boolean; id?: string; slug?: string; error?: string }> {
  return saveArticleToCollection("news", newsData, id);
}

export async function deleteNews(id: string): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database not connected" };
  try {
    await db.collection("news").doc(id).delete();
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Failed to delete news" };
  }
}

// ---------------- PROGRAMS (UG, PG & MBA SPECIALIZATIONS) ----------------

function getProgramCollectionName(type: "ug" | "pg" | "mba"): string {
  if (type === "ug") return "ugPrograms";
  if (type === "pg") return "pgPrograms";
  return "mbaSpecializations";
}

function docToProgram(docId: string, data: Record<string, unknown>, type: "ug" | "pg" | "mba"): Program {
  return {
    id: docId,
    name: (data.name as string) || "",
    slug: (data.slug as string) || docId,
    type,
    degree: (data.degree as string) || "",
    duration: (data.duration as string) || "",
    overview: (data.overview as string) || "",
    description: (data.description as string) || "",
    eligibility: (data.eligibility as string) || "",
    admissionProcess: (data.admissionProcess as string) || "",
    curriculum: Array.isArray(data.curriculum) ? (data.curriculum as Program["curriculum"]) : [],
    fees: Array.isArray(data.fees) ? (data.fees as Program["fees"]) : [],
    careerOpportunities: Array.isArray(data.careerOpportunities) ? (data.careerOpportunities as string[]) : [],
    featuredImage: (data.featuredImage as string) || "",
    content: (data.content as string) || "",
    faqs: Array.isArray(data.faqs) ? (data.faqs as Program["faqs"]) : [],
    status: (data.status as Program["status"]) || "published",
    seoTitle: data.seoTitle as string | undefined,
    seoDescription: data.seoDescription as string | undefined,
    createdAt: (data.createdAt as string) || new Date().toISOString(),
    updatedAt: (data.updatedAt as string) || new Date().toISOString(),
  };
}

export function getCandidateSlugs(slug: string): string[] {
  if (!slug) return [];
  const clean = slug.toLowerCase().trim();
  const set = new Set<string>();

  set.add(clean);

  // 1. Acronym map match
  const mapped = ACRONYM_MAP[clean];
  if (mapped) set.add(mapped);

  // 2. Stripped prefixes/suffixes (distance-, online-, mba-, dusol-, -from-dusol)
  const stripped = clean
    .replace(/^(distance-|online-|mba-|dusol-)/, "")
    .replace(/-from-dusol$/, "");
  if (stripped && stripped !== clean) {
    set.add(stripped);
    const strippedMapped = ACRONYM_MAP[stripped];
    if (strippedMapped) set.add(strippedMapped);
  }

  // 3. Prefixes
  set.add(`distance-${clean}`);
  set.add(`mba-${clean}`);
  if (stripped) {
    set.add(`distance-${stripped}`);
    set.add(`mba-${stripped}`);
  }

  // 4. Reverse lookup from ACRONYM_MAP
  for (const [key, target] of Object.entries(ACRONYM_MAP)) {
    if (target === clean || target === stripped) {
      set.add(key);
      set.add(target);
    }
  }

  return Array.from(set).filter(Boolean);
}

// Low-level DB query helper: distinguishes missing vs draft-blocked so drafted docs don't fall back to defaults
async function lookupProgramInDb(
  type: "ug" | "pg" | "mba",
  slugOrId: string,
  allowDraft = false
): Promise<{ exists: boolean; program: Program | null }> {
  const db = getDb();
  if (!db || !slugOrId) return { exists: false, program: null };
  const collName = getProgramCollectionName(type);
  const candidates = getCandidateSlugs(slugOrId);

  try {
    // 1. Check direct doc IDs in DB for all candidates
    let foundBlockedDraft = false;
    for (const candidate of candidates) {
      const doc = await db.collection(collName).doc(candidate).get();
      if (doc.exists) {
        const data = doc.data()!;
        if (allowDraft || data.status === "published") {
          return { exists: true, program: docToProgram(doc.id, data, type) };
        }
        foundBlockedDraft = true;
      }
    }

    // 2. Query where slug in candidates (batch of up to 30)
    const chunk = candidates.slice(0, 30);
    const snapshot = await db.collection(collName).where("slug", "in", chunk).limit(5).get();
    if (!snapshot.empty) {
      for (const doc of snapshot.docs) {
        const data = doc.data();
        if (allowDraft || data.status === "published") {
          return { exists: true, program: docToProgram(doc.id, data, type) };
        }
        foundBlockedDraft = true;
      }
    }

    return { exists: foundBlockedDraft, program: null };
  } catch (error) {
    console.error(`[getProgramFromDb] Error querying ${type} for "${slugOrId}":`, error);
    return { exists: false, program: null };
  }
}

export async function getProgramFromDb(
  type: "ug" | "pg" | "mba",
  slugOrId: string,
  allowDraft = false
): Promise<Program | null> {
  const result = await lookupProgramInDb(type, slugOrId, allowDraft);
  return result.program;
}

export async function getAllPrograms(type: "ug" | "pg" | "mba", onlyPublished = false): Promise<Program[]> {
  await ensureDynamic();
  const db = getDb();
  if (!db) {
    return getDefaultPrograms(type);
  }
  const collName = getProgramCollectionName(type);

  try {
    const snapshot = await db.collection(collName).get();

    const dbPrograms: Program[] = [];
    const seenCanonical = new Set<string>();

    snapshot.forEach((doc: QueryDocumentSnapshot) => {
      const data = doc.data();
      const p = docToProgram(doc.id, data, type);
      dbPrograms.push(p);
      seenCanonical.add(getCanonicalProgramSlug(p).toLowerCase());
      seenCanonical.add(p.slug.toLowerCase());
      seenCanonical.add(p.id.toLowerCase());
    });

    // Fallback: If any default program is not yet in the DB (even as draft), append it
    const defaults = getDefaultPrograms(type);
    const missingDefaults = defaults.filter(
      (d) =>
        !seenCanonical.has(getCanonicalProgramSlug(d).toLowerCase()) &&
        !seenCanonical.has(d.slug.toLowerCase()) &&
        !seenCanonical.has(d.id.toLowerCase())
    );

    const merged = [...dbPrograms, ...missingDefaults].filter(
      (p) => !onlyPublished || p.status === "published"
    );
    merged.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return merged;
  } catch (error) {
    handleFirestoreError(`getAllPrograms (${type})`, error);
    return getDefaultPrograms(type);
  }
}

export async function getProgramById(type: "ug" | "pg" | "mba", id: string): Promise<Program | null> {
  await ensureDynamic();
  const db = getDb();
  if (!db) return getDefaultProgramById(id) || getDefaultProgramBySlug(type, id);
  const collName = getProgramCollectionName(type);

  try {
    const doc = await db.collection(collName).doc(id).get();
    if (doc.exists) {
      return docToProgram(doc.id, doc.data()!, type);
    }
    // Also try candidate slugs/aliases in DB before falling back to default
    const dbProgram = await getProgramFromDb(type, id, true);
    if (dbProgram) return dbProgram;

    return getDefaultProgramById(id) || getDefaultProgramBySlug(type, id);
  } catch (error) {
    console.error(`[getProgramById] Error for ${type}:`, error);
    return getDefaultProgramById(id) || getDefaultProgramBySlug(type, id);
  }
}

// FIRST PRIORITY: Always query Firestore Database first. Fallback to default files only if not found in DB.
export async function getProgramBySlug(type: "ug" | "pg" | "mba", slug: string, allowDraft = false): Promise<Program | null> {
  await ensureDynamic();

  // 1. FIRST PRIORITY: Query DB
  const lookup = await lookupProgramInDb(type, slug, allowDraft);
  if (lookup.program) {
    return lookup.program;
  }
  if (lookup.exists) {
    return null;
  }

  // 2. SECOND PRIORITY (Fallback): Default files if not found in DB
  return getDefaultProgramBySlug(type, slug);
}

// Unified multi-collection lookup across MBA, PG, and UG with DB AS 1ST PRIORITY
export async function findProgramAnyType(slug: string, allowDraft = false): Promise<Program | null> {
  await ensureDynamic();

  // 1. FIRST PRIORITY: Check Firestore DB across all 3 collections
  const mbaLookup = await lookupProgramInDb("mba", slug, allowDraft);
  if (mbaLookup.program) return mbaLookup.program;
  if (mbaLookup.exists) return null;

  const pgLookup = await lookupProgramInDb("pg", slug, allowDraft);
  if (pgLookup.program) return pgLookup.program;
  if (pgLookup.exists) return null;

  const ugLookup = await lookupProgramInDb("ug", slug, allowDraft);
  if (ugLookup.program) return ugLookup.program;
  if (ugLookup.exists) return null;

  // 2. SECOND PRIORITY (Fallback): Check default files across types
  const program =
    getDefaultProgramBySlug("mba", slug) ||
    getDefaultProgramBySlug("pg", slug) ||
    getDefaultProgramBySlug("ug", slug) ||
    getDefaultProgramBySlug(undefined, slug);

  return program || null;
}

export async function saveProgram(
  type: "ug" | "pg" | "mba",
  programData: Partial<Program> & { name: string },
  id?: string
): Promise<{ success: boolean; id?: string; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database not connected" };
  const collName = getProgramCollectionName(type);

  try {
    const slug = programData.slug ? generateSlug(programData.slug) : generateSlug(programData.name);

    // Validate slug uniqueness
    const slugQuery = await db.collection(collName).where("slug", "==", slug).get();
    const existing = slugQuery.docs.find((d) => (id ? d.id !== id : true));
    if (existing) {
      return { success: false, error: `A ${type.toUpperCase()} program with slug '${slug}' already exists.` };
    }

    const now = new Date().toISOString();
    const docId = id || slug || db.collection(collName).doc().id;

    const dataToSave = {
      ...programData,
      type,
      slug,
      updatedAt: now,
      createdAt: programData.createdAt || now,
    };

    await db.collection(collName).doc(docId).set(dataToSave, { merge: true });
    return { success: true, id: docId };
  } catch (error: unknown) {
    console.error(`[saveProgram] Error for ${type}:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to save program" };
  }
}

export async function deleteProgram(type: "ug" | "pg" | "mba", id: string): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database not connected" };
  const collName = getProgramCollectionName(type);
  try {
    await db.collection(collName).doc(id).delete();
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Failed to delete program" };
  }
}

// ---------------- STUDENT ZONE ----------------

export async function getAllStudentZoneItems(onlyPublished = false): Promise<StudentZoneItem[]> {
  await ensureDynamic();
  const db = getDb();
  if (!db) return getDefaultStudentZoneItems();

  try {
    const snapshot = await db.collection("studentZone").get();
    const items: StudentZoneItem[] = [];
    const seenCanonical = new Set<string>();

    snapshot.forEach((doc: QueryDocumentSnapshot) => {
      const data = doc.data();
      const item: StudentZoneItem = {
        id: doc.id,
        title: data.title || "",
        slug: data.slug || doc.id,
        category: data.category || "General",
        summary: data.summary || "",
        content: data.content || "",
        featuredImage: data.featuredImage || "",
        externalLink: data.externalLink || "",
        downloadUrl: data.downloadUrl || "",
        quickSteps: Array.isArray(data.quickSteps) ? data.quickSteps : [],
        status: data.status || "published",
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        createdAt: data.createdAt || new Date().toISOString(),
        updatedAt: data.updatedAt || new Date().toISOString(),
      };
      items.push(item);
      seenCanonical.add(getCanonicalStudentZoneSlug(item).toLowerCase());
      seenCanonical.add(item.id.toLowerCase());
      seenCanonical.add(item.slug.toLowerCase());
    });

    const defaults = getDefaultStudentZoneItems();
    const missingDefaults = defaults.filter(
      (d) =>
        !seenCanonical.has(getCanonicalStudentZoneSlug(d).toLowerCase()) &&
        !seenCanonical.has(d.id.toLowerCase()) &&
        !seenCanonical.has(d.slug.toLowerCase())
    );

    const merged = [...items, ...missingDefaults].filter(
      (item) => !onlyPublished || item.status === "published"
    );
    merged.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return merged;
  } catch (error) {
    handleFirestoreError("getAllStudentZoneItems", error);
    return getDefaultStudentZoneItems();
  }
}

export async function getStudentZoneItemById(id: string): Promise<StudentZoneItem | null> {
  await ensureDynamic();
  const db = getDb();
  if (!db) return null;

  try {
    const doc = await db.collection("studentZone").doc(id).get();
    if (!doc.exists) return null;
    const data = doc.data()!;
    return {
      id: doc.id,
      title: data.title || "",
      slug: data.slug || doc.id,
      category: data.category || "General",
      summary: data.summary || "",
      content: data.content || "",
      featuredImage: data.featuredImage || "",
      externalLink: data.externalLink || "",
      downloadUrl: data.downloadUrl || "",
      quickSteps: Array.isArray(data.quickSteps) ? data.quickSteps : [],
      status: data.status || "published",
      seoTitle: data.seoTitle,
      seoDescription: data.seoDescription,
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: data.updatedAt || new Date().toISOString(),
    };
  } catch (error) {
    console.error("[getStudentZoneItemById] Error:", error);
    return null;
  }
}

function docToStudentZoneItem(docId: string, data: Record<string, unknown>): StudentZoneItem {
  return {
    id: docId,
    title: (data.title as string) || "",
    slug: (data.slug as string) || docId,
    category: (data.category as string) || "General",
    summary: (data.summary as string) || "",
    content: (data.content as string) || "",
    featuredImage: (data.featuredImage as string) || "",
    externalLink: (data.externalLink as string) || "",
    downloadUrl: (data.downloadUrl as string) || "",
    quickSteps: Array.isArray(data.quickSteps) ? (data.quickSteps as string[]) : [],
    status: (data.status as StudentZoneItem["status"]) || "published",
    seoTitle: data.seoTitle as string | undefined,
    seoDescription: data.seoDescription as string | undefined,
    createdAt: (data.createdAt as string) || new Date().toISOString(),
    updatedAt: (data.updatedAt as string) || new Date().toISOString(),
  };
}

export async function getStudentZoneItemBySlug(slug: string, allowDraft = false): Promise<StudentZoneItem | null> {
  await ensureDynamic();
  const db = getDb();
  if (!db) return getDefaultStudentZoneItemBySlug(slug);

  const candidates = getStudentZoneCandidateSlugs(slug);

  try {
    let foundBlockedDraft = false;

    // 1. Check direct doc IDs for all candidate aliases
    for (const candidate of candidates) {
      const byId = await db.collection("studentZone").doc(candidate).get();
      if (byId.exists) {
        const data = byId.data()!;
        if (allowDraft || data.status === "published") {
          return docToStudentZoneItem(byId.id, data);
        }
        foundBlockedDraft = true;
      }
    }

    // 2. Query where slug in candidates
    const chunk = candidates.slice(0, 30);
    if (chunk.length > 0) {
      const snapshot = await db.collection("studentZone").where("slug", "in", chunk).limit(5).get();
      if (!snapshot.empty) {
        for (const doc of snapshot.docs) {
          const data = doc.data();
          if (allowDraft || data.status === "published") {
            return docToStudentZoneItem(doc.id, data);
          }
          foundBlockedDraft = true;
        }
      }
    }

    if (foundBlockedDraft) return null;

    return getDefaultStudentZoneItemBySlug(slug);
  } catch (error) {
    console.error("[getStudentZoneItemBySlug] Error:", error);
    return getDefaultStudentZoneItemBySlug(slug);
  }
}

export async function saveStudentZoneItem(
  data: Partial<StudentZoneItem> & { title: string },
  id?: string
): Promise<{ success: boolean; id?: string; slug?: string; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database not connected" };

  try {
    const slug = data.slug ? generateSlug(data.slug) : generateSlug(data.title);
    const docId = id || slug;
    const now = new Date().toISOString();

    const payload = {
      ...data,
      title: data.title,
      slug,
      category: data.category || "General",
      summary: data.summary || "",
      content: data.content || "",
      featuredImage: data.featuredImage || "",
      externalLink: data.externalLink || "",
      downloadUrl: data.downloadUrl || "",
      quickSteps: Array.isArray(data.quickSteps) ? data.quickSteps : [],
      status: data.status || "published",
      seoTitle: data.seoTitle || data.title,
      seoDescription: data.seoDescription || data.summary || "",
      updatedAt: now,
      ...(id ? {} : { createdAt: now }),
    };

    await db.collection("studentZone").doc(docId).set(payload, { merge: true });
    return { success: true, id: docId, slug };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Failed to save student zone item" };
  }
}

export async function deleteStudentZoneItem(id: string): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database not connected" };
  try {
    await db.collection("studentZone").doc(id).delete();
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Failed to delete student zone item" };
  }
}

// ---------------- MEDIA & SITE SETTINGS ----------------

export async function getMediaList(): Promise<MediaItem[]> {
  const db = getDb();
  const mediaList: MediaItem[] = [];

  if (db) {
    try {
      const snap = await db.collection("media").get();
      snap.forEach((doc) => {
        const d = doc.data();
        mediaList.push({
          id: doc.id,
          name: (d.name as string) || doc.id,
          fileName: (d.fileName as string) || doc.id,
          url: (d.url as string) || `/uploads/${doc.id}`,
          size: Number(d.size) || 0,
          type: (d.type as string) || (d.mimeType as string) || "image/jpeg",
          mimeType: (d.mimeType as string) || (d.type as string) || "image/jpeg",
          createdAt: (d.createdAt as string) || (d.uploadedAt as string) || new Date().toISOString(),
          uploadedAt: (d.uploadedAt as string) || (d.createdAt as string) || new Date().toISOString(),
        });
      });
      mediaList.sort(
        (a, b) =>
          new Date(b.uploadedAt || b.createdAt).getTime() -
          new Date(a.uploadedAt || a.createdAt).getTime()
      );
    } catch (e) {
      console.warn("[getMediaList] Firestore fetch failed:", e);
    }
  }

  if (mediaList.length === 0) {
    try {
      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      const files = await fs.readdir(uploadsDir);
      for (const file of files) {
        if (!file.startsWith(".")) {
          const stats = await fs.stat(path.join(uploadsDir, file));
          const iso = stats.birthtime.toISOString();
          mediaList.push({
            id: file,
            name: file,
            fileName: file,
            url: `/uploads/${file}`,
            size: stats.size,
            type: "image",
            mimeType: file.endsWith(".pdf") ? "application/pdf" : "image/jpeg",
            createdAt: iso,
            uploadedAt: iso,
          });
        }
      }
    } catch {
      // Directory may not exist yet
    }
  }

  return mediaList;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  portalName: "DU SOL Portal · School of Open Learning",
  helplineNumber: "+91 83368 89553",
  supportEmail: "hi@edukyu.com",
  campusAddress: "5, Cavalry Lane, University of Delhi, Delhi - 110007",
  academicSession: "2026-2027",
  admissionsOpen: true,
  socialLinks: {
    facebook: "https://facebook.com/edukyu",
    twitter: "https://twitter.com/edukyu",
    youtube: "https://youtube.com/@edukyu",
    linkedin: "https://linkedin.com/company/edukyu",
  },
  updatedAt: "2026-10-24T00:00:00.000Z",
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const db = getDb();
  if (!db) return DEFAULT_SITE_SETTINGS;
  try {
    const doc = await db.collection("siteContent").doc("settings").get();
    if (!doc.exists) return DEFAULT_SITE_SETTINGS;
    const data = doc.data() as Partial<SiteSettings>;
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...data,
      socialLinks: {
        ...DEFAULT_SITE_SETTINGS.socialLinks,
        ...(data.socialLinks || {}),
      },
    };
  } catch (error) {
    handleFirestoreError("getSiteSettings", error);
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function saveSiteSettings(
  data: Partial<SiteSettings>
): Promise<{ success: boolean; settings?: SiteSettings; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database not connected" };
  try {
    const current = await getSiteSettings();
    const updated: SiteSettings = {
      ...current,
      ...data,
      socialLinks: {
        ...current.socialLinks,
        ...(data.socialLinks || {}),
      },
      updatedAt: new Date().toISOString(),
    };
    await db.collection("siteContent").doc("settings").set(updated, { merge: true });
    return { success: true, settings: updated };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save settings",
    };
  }
}

export function getDatabaseStatus() {
  const connected = Boolean(getDb());
  return {
    connected,
    provider: connected ? "Google Cloud Firestore" : "Disconnected (No Key)",
    projectId: getFirebaseProjectId(),
    databaseId: "(default)",
  };
}

// ---------------- DASHBOARD STATS & ANALYTICS ----------------

export async function getDashboardStats(): Promise<DashboardStats> {
  const [blogs, news, ug, pg, mba, studentZone, media, leads] = await Promise.all([
    getAllBlogs(),
    getAllNews(),
    getAllPrograms("ug"),
    getAllPrograms("pg"),
    getAllPrograms("mba"),
    getAllStudentZoneItems(),
    getMediaList(),
    getLeads({ limit: 500 }),
  ]);

  const publishedBlogs = blogs.filter((b) => b.status === "published").length;
  const draftBlogs = blogs.filter((b) => b.status === "draft").length;

  const publishedNews = news.filter((n) => n.status === "published").length;
  const draftNews = news.filter((n) => n.status === "draft").length;

  const publishedUG = ug.filter((p) => p.status === "published").length;
  const publishedPG = pg.filter((p) => p.status === "published").length;
  const publishedMBA = mba.filter((p) => p.status === "published").length;
  const publishedSZ = studentZone.filter((s) => s.status === "published").length;

  const todayStr = new Date().toISOString().split("T")[0];
  const todayLeads = leads.filter((l) => {
    const d = (l.created_at_iso || "").toString().split("T")[0];
    return d === todayStr;
  }).length;
  const contactedLeads = leads.filter((l) => l.status === "contacted").length;
  const enrolledLeads = leads.filter((l) => l.status === "enrolled").length;

  const combinedRecent: DashboardStats["recentActivity"] = [
    ...blogs.map((b) => ({
      id: b.id,
      title: b.title,
      type: "blog" as const,
      status: b.status,
      updatedAt: b.updatedAt,
      href: `/admin/blogs/${b.id}/edit`,
    })),
    ...news.map((n) => ({
      id: n.id,
      title: n.title,
      type: "news" as const,
      status: n.status,
      updatedAt: n.updatedAt,
      href: `/admin/news/${n.id}/edit`,
    })),
    ...ug.map((p) => ({
      id: p.id,
      title: p.name,
      type: "ug" as const,
      status: p.status,
      updatedAt: p.updatedAt,
      href: `/admin/ug-programs/${p.id}/edit`,
    })),
    ...pg.map((p) => ({
      id: p.id,
      title: p.name,
      type: "pg" as const,
      status: p.status,
      updatedAt: p.updatedAt,
      href: `/admin/pg-programs/${p.id}/edit`,
    })),
    ...mba.map((p) => ({
      id: p.id,
      title: p.name,
      type: "mba" as const,
      status: p.status,
      updatedAt: p.updatedAt,
      href: `/admin/mba-specializations/${p.id}/edit`,
    })),
    ...studentZone.map((s) => ({
      id: s.id,
      title: s.title,
      type: "student-zone" as const,
      status: s.status,
      updatedAt: s.updatedAt,
      href: `/admin/student-zone/${s.id}/edit`,
    })),
  ];

  combinedRecent.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return {
    totalBlogs: blogs.length,
    publishedBlogs,
    draftBlogs,
    totalNews: news.length,
    publishedNews,
    draftNews,
    totalUGPrograms: ug.length,
    publishedUGPrograms: publishedUG,
    totalPGPrograms: pg.length,
    publishedPGPrograms: publishedPG,
    totalMBASpecializations: mba.length,
    publishedMBASpecializations: publishedMBA,
    totalStudentZoneItems: studentZone.length,
    publishedStudentZoneItems: publishedSZ,
    totalMedia: media.length,
    totalLeads: leads.length,
    todayLeads,
    contactedLeads,
    enrolledLeads,
    recentLeads: leads.slice(0, 6),
    recentActivity: combinedRecent.slice(0, 10),
  };
}

export async function getAnalyticsData(period: string = "7d") {
  const [leads, blogs, news, ug, pg, mba, studentZone] = await Promise.all([
    getLeads({ limit: 500 }),
    getAllBlogs(),
    getAllNews(),
    getAllPrograms("ug"),
    getAllPrograms("pg"),
    getAllPrograms("mba"),
    getAllStudentZoneItems(),
  ]);

  let activeTeamMembers = 1;
  const db = getDb();
  if (db) {
    try {
      const adminSnap = await db.collection("adminUsers").get();
      if (!adminSnap.empty) activeTeamMembers = adminSnap.size;
    } catch {}
  }

  const days = period === "30d" ? 30 : period === "90d" ? 90 : period === "all" ? 180 : 7;
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  const periodLeads = leads.filter((l) => {
    const d = new Date(l.created_at_iso || 0);
    return !isNaN(d.getTime()) && d >= cutoffDate;
  });

  const periodTotal = periodLeads.length;
  const enrolledCount = periodLeads.filter((l) => l.status === "enrolled").length;
  const contactedCount = periodLeads.filter((l) => l.status === "contacted").length;
  const inProgressCount = periodLeads.filter((l) => l.status === "in-progress").length;
  const crmSyncedCount = periodLeads.filter((l) => l.crm_status === "synced").length;

  const courseMap: Record<string, number> = {};
  periodLeads.forEach((l) => {
    const c = (l.course || l.programme || "").trim() || "Unspecified Program";
    courseMap[c] = (courseMap[c] || 0) + 1;
  });

  const topPrograms = Object.entries(courseMap)
    .map(([name, count]) => ({
      name,
      count,
      percentage: periodTotal > 0 ? Math.round((count / periodTotal) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const sourceMap: Record<string, number> = {};
  periodLeads.forEach((l) => {
    const s = (l.form_source || l.source_name || "").trim() || "Website Form";
    sourceMap[s] = (sourceMap[s] || 0) + 1;
  });

  const leadSources = Object.entries(sourceMap)
    .map(([name, count]) => ({
      name,
      count,
      percentage: periodTotal > 0 ? Math.round((count / periodTotal) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const timeline: { date: string; inquiries: number; conversions: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const displayDate = d.toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      timeZone: "Asia/Kolkata",
    });

    const dayLeads = periodLeads.filter((l) => {
      const ld = (l.created_at_iso || "").toString().split("T")[0];
      return ld === dateStr;
    });

    const dayEnrolled = dayLeads.filter((l) => l.status === "enrolled").length;

    timeline.push({
      date: displayDate,
      inquiries: dayLeads.length,
      conversions: dayEnrolled,
    });
  }

  const geoMap: Record<string, number> = {};
  periodLeads.forEach((l) => {
    const state = (l.state || l.city || "").trim();
    if (state) {
      geoMap[state] = (geoMap[state] || 0) + 1;
    }
  });
  const geographic = Object.entries(geoMap)
    .map(([state, count]) => ({ state, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const publishedBlogs = blogs.filter((b) => b.status === "published").length;
  const publishedNews = news.filter((n) => n.status === "published").length;
  const publishedUG = ug.filter((p) => p.status === "published").length;
  const publishedPG = pg.filter((p) => p.status === "published").length;
  const publishedMBA = mba.filter((p) => p.status === "published").length;
  const publishedSZ = studentZone.filter((s) => s.status === "published").length;
  const totalPublishedContent =
    publishedBlogs + publishedNews + publishedUG + publishedPG + publishedMBA + publishedSZ;

  const conversionRate =
    periodTotal > 0 ? ((enrolledCount / periodTotal) * 100).toFixed(1) : "0.0";

  return {
    period,
    overview: {
      totalPublishedContent,
      totalInquiries: periodTotal,
      conversionRate: `${conversionRate}%`,
      convertedStudents: enrolledCount,
      crmSyncedCount,
      activeTeamMembers,
    },
    funnel: [
      { stage: "Total Inquiries", count: periodTotal, color: "bg-blue-500" },
      { stage: "Contacted", count: contactedCount, color: "bg-amber-500" },
      { stage: "In Progress", count: inProgressCount, color: "bg-indigo-500" },
      { stage: "Enrolled", count: enrolledCount, color: "bg-emerald-500" },
    ],
    topPrograms,
    timeline,
    geographic,
    leadSources,
    contentBreakdown: [
      { label: "UG Programs", published: publishedUG, total: ug.length },
      { label: "PG Programs", published: publishedPG, total: pg.length },
      { label: "MBA Specializations", published: publishedMBA, total: mba.length },
      { label: "Student Zone", published: publishedSZ, total: studentZone.length },
      { label: "Blogs & Articles", published: publishedBlogs, total: blogs.length },
      { label: "News & Notices", published: publishedNews, total: news.length },
    ],
  };
}

// ---------------- CATEGORIES ----------------

export async function getAllCategories(): Promise<Category[]> {
  await ensureDynamic();
  const db = getDb();
  if (!db) return [];
  try {
    const snap = await db.collection("categories").get();
    const categories: Category[] = [];
    snap.forEach((d) => {
      const data = d.data();
      categories.push({
        id: d.id,
        name: data.name || d.id,
        slug: data.slug || generateSlug(data.name || d.id),
        description: data.description || "",
      });
    });
    return categories;
  } catch {
    return [];
  }
}

export async function saveCategory(name: string, description?: string): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database not connected" };
  try {
    const slug = generateSlug(name);
    await db.collection("categories").doc(slug).set(
      {
        name,
        slug,
        description: description || "",
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Failed to save category" };
  }
}

export async function deleteCategory(slug: string): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database not connected" };
  try {
    await db.collection("categories").doc(slug).delete();
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Failed to delete category" };
  }
}

// ---------------- IMPORT HISTORY ----------------

export async function logImportHistory(entry: {
  fileName: string;
  fileSize: number;
  fileType: "pdf" | "docx";
  section: string;
  recordId: string;
  recordTitle: string;
  status: "draft" | "published";
  adminEmail: string;
}): Promise<void> {
  const db = getDb();
  if (!db) return;
  try {
    const now = new Date().toISOString();
    await db.collection("importHistory").add({
      ...entry,
      createdAt: now,
    });
  } catch (e) {
    console.error("[logImportHistory] Error:", e);
  }
}

export async function getImportHistory(limit = 50): Promise<Array<Record<string, unknown>>> {
  const db = getDb();
  if (!db) return [];
  try {
    const snap = await db.collection("importHistory").orderBy("createdAt", "desc").limit(limit).get();
    const items: Array<Record<string, unknown>> = [];
    snap.forEach((doc) => {
      items.push({ id: doc.id, ...doc.data() });
    });
    return items;
  } catch (e) {
    console.error("[getImportHistory] Error:", e);
    return [];
  }
}

// ---------------- LEADS / ENQUIRIES ----------------

export async function insertLead(leadData: Partial<Lead>): Promise<{ id: string }> {
  const db = getDb();
  if (!db) throw new Error("Database not connected");

  const now = new Date().toISOString();
  const payload = {
    name: leadData.name || "",
    mobile: leadData.mobile || "",
    email: leadData.email || "",
    city: leadData.city || leadData.state || "Delhi",
    state: leadData.state || leadData.city || "Delhi",
    course: leadData.course || leadData.programme || "",
    programme: leadData.programme || leadData.course || "",
    prog_id: leadData.prog_id || "",
    university_name: leadData.university_name || "Delhi University (DU SOL)",
    university_code: leadData.university_code || "DU_SOL",
    source_name: leadData.source_name || "WS_DUSOL",
    source_id: leadData.source_id || "499",
    form_source: leadData.form_source || "",
    supplier_id: leadData.supplier_id || "",
    page_url: leadData.page_url || "",
    data_from: leadData.data_from || leadData.page_url || "",
    selected_challenges: leadData.selected_challenges || "",
    crm_status: leadData.crm_status || "pending",
    crm_lead_id: leadData.crm_lead_id || "",
    crm_response: leadData.crm_response || "",
    status: leadData.status || "new",
    created_at_iso: now,
    created_at: new Date(),
  };

  const docRef = await db.collection("crm_leads").add(payload);
  return { id: docRef.id };
}

export async function getLeads(options?: {
  limit?: number;
  search?: string;
  course?: string;
}): Promise<Lead[]> {
  const db = getDb();
  if (!db) return [];
  try {
    const limitNum = options?.limit || 100;
    const snap = await db
      .collection("crm_leads")
      .orderBy("created_at_iso", "desc")
      .limit(limitNum)
      .get();

    let leads: Lead[] = [];
    snap.forEach((doc) => {
      const data = doc.data();
      leads.push({
        id: doc.id,
        name: data.name || "",
        mobile: data.mobile || "",
        email: data.email || "",
        city: data.city || data.state || "",
        state: data.state || data.city || "",
        course: data.course || data.programme || "",
        programme: data.programme || data.course || "",
        prog_id: data.prog_id || "",
        university_name: data.university_name || "",
        university_code: data.university_code || "",
        source_name: data.source_name || "",
        source_id: data.source_id || "",
        form_source: data.form_source || "",
        supplier_id: data.supplier_id || "",
        page_url: data.page_url || "",
        data_from: data.data_from || "",
        selected_challenges: data.selected_challenges || "",
        crm_status: data.crm_status || "pending",
        crm_lead_id: data.crm_lead_id || "",
        crm_response: data.crm_response || "",
        status: data.status || "new",
        created_at_iso: data.created_at_iso || "",
      });
    });

    if (options?.search) {
      const q = options.search.toLowerCase().trim();
      leads = leads.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.mobile.includes(q) ||
          l.email.toLowerCase().includes(q) ||
          (l.course && l.course.toLowerCase().includes(q)) ||
          (l.city && l.city.toLowerCase().includes(q))
      );
    }

    if (options?.course) {
      const c = options.course.toLowerCase().trim();
      leads = leads.filter((l) => l.course && l.course.toLowerCase().includes(c));
    }

    return leads;
  } catch (error) {
    console.error("[getLeads] Error fetching leads:", error);
    return [];
  }
}

export async function updateLeadStatus(
  leadId: string,
  status: "new" | "contacted" | "in-progress" | "enrolled" | "closed",
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database not connected" };
  try {
    const updatePayload: Record<string, unknown> = {
      status,
      updated_at_iso: new Date().toISOString(),
    };
    if (typeof notes === "string") {
      updatePayload.notes = notes;
    }
    await db.collection("crm_leads").doc(leadId).update(updatePayload);
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Failed to update lead status" };
  }
}

export async function deleteLead(leadId: string): Promise<{ success: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { success: false, error: "Database not connected" };
  try {
    await db.collection("crm_leads").doc(leadId).delete();
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Failed to delete lead" };
  }
}

// ---------------- HOME PAGE CONTENT ----------------

export {
  DEFAULT_HOME_PAGE_CONTENT,
  getHomePageContent,
  saveHomePageContent,
} from "./home-page-cms";

