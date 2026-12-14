"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Save,
  ArrowLeft,
  Globe,
  AlertCircle,
  CheckCircle2,
  Eye,
  X,
  Plus,
  Clock,
  RotateCcw,
  FileText,
  Loader2,
  Image as ImageIcon,
  Video as VideoIcon,
  PlayCircle,
  UploadCloud,
  Copy,
  Check,
  HelpCircle,
  Table as TableIcon,
  Code2,
  Link2,
  ChevronDown,
  ChevronUp,
  FolderOpen,
  Layers,
  Trash2,
} from "lucide-react";
import { RichTextEditor } from "./RichTextEditor";
import { ImageUploader } from "./ImageUploader";
import {
  ALLOWED_IMAGE_ACCEPT,
  MediaLibraryModal,
  validateImageFile,
} from "./MediaLibraryModal";
import { BlogPreviewModal } from "./BlogPreviewModal";
import type {
  Blog,
  BlogContentImage,
  BlogFAQ,
  BlogSection,
  BlogUploadedVideo,
  BlogUrlRedirect,
  BlogYouTubeVideo,
} from "@/lib/types";
import { normalizeSlugInput, slugify } from "@/lib/slug";
import {
  BLOG_CATEGORIES,
  NEWS_CATEGORIES,
  estimateReadingTime,
} from "@/lib/blog-constants";
import {
  ALLOWED_VIDEO_ACCEPT,
  normalizeGoogleFormEmbedUrl,
  PRESET_BLOG_TAGS,
  toYouTubeEmbedUrl,
  validateVideoFile,
} from "@/lib/blog-media";
import { sanitizeSafeUrl, sanitizeSchemaMarkup } from "@/lib/sanitize";
import { getSiteUrl } from "@/lib/url-mappings";

function serializeSectionsToHtml(sections: BlogSection[]): string {
  const hasAnyContent = sections.some(
    (s) =>
      s.content.replace(/<[^>]*>/g, " ").trim().length > 0 ||
      s.content.includes("<img") ||
      s.content.includes("<iframe") ||
      s.content.includes("<video")
  );
  if (!hasAnyContent) return "";
  return sections
    .map((s) => {
      const spacing = Number.isFinite(Number(s.spacing)) ? Number(s.spacing) : 48;
      return `<div class="blog-section" style="margin-bottom:${spacing}px">${s.content || ""}</div>`;
    })
    .join("\n");
}

function getInitialSections(initialData?: Blog | null): BlogSection[] {
  if (
    initialData?.sections &&
    Array.isArray(initialData.sections) &&
    initialData.sections.length > 0
  ) {
    return initialData.sections.map((s, idx) => ({
      id: s.id ?? `section-${idx + 1}`,
      content: String(s.content || ""),
      spacing: Number.isFinite(Number(s.spacing)) ? Number(s.spacing) : 48,
      innerSpacing: Number.isFinite(Number(s.innerSpacing)) ? Number(s.innerSpacing) : 16,
    }));
  }
  return [
    {
      id: "section-1",
      content: initialData?.content || "",
      spacing: 48,
      innerSpacing: 16,
    },
  ];
}

interface BlogFormProps {
  initialData?: Blog | null;
  isEditing?: boolean;
  mode?: "blog" | "news";
}

const DEFAULT_FORM_HTML = `<form class="dusol-inline-form space-y-3 p-5 rounded-2xl border border-slate-200 bg-slate-50">
  <h4 class="font-bold text-slate-900 text-base">Request Free DU SOL Counselling</h4>
  <input type="text" name="name" placeholder="Student Full Name" required class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm" />
  <input type="tel" name="phone" placeholder="Mobile Number" required class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm" />
  <button type="submit" class="px-4 py-2 rounded-lg bg-[#652a7c] text-white text-xs font-bold">Submit Enquiry</button>
</form>`;

export function BlogForm({
  initialData,
  isEditing = false,
  mode = "blog",
}: BlogFormProps) {
  const router = useRouter();
  const isNews = mode === "news";
  const defaultCategories = isNews ? NEWS_CATEGORIES : BLOG_CATEGORIES;
  const apiBase = isNews ? "/api/admin/news" : "/api/admin/blogs";
  const adminBasePath = isNews ? "/admin/news" : "/admin/blogs";
  const publicBasePath = isNews ? "/news" : "/blogs";
  const entityLabel = isNews ? "News Article" : "Blog Article";

  const [categoryOptions, setCategoryOptions] = useState<string[]>([...defaultCategories]);
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [autoSlug, setAutoSlug] = useState(!isEditing);
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || "");
  const [sections, setSections] = useState<BlogSection[]>(() =>
    getInitialSections(initialData)
  );
  const [category, setCategory] = useState(initialData?.category || defaultCategories[0]);
  const [author, setAuthor] = useState(
    initialData?.author || (isNews ? "DU SOL News Desk" : "DU SOL Editorial Team")
  );
  const [coverImage, setCoverImage] = useState(
    initialData?.coverImage || initialData?.featuredImage || ""
  );
  const [coverImageAlt, setCoverImageAlt] = useState(initialData?.coverImageAlt || "");
  const [headerBgImage, setHeaderBgImage] = useState(initialData?.headerBgImage || "");
  const [headerBgAlt, setHeaderBgAlt] = useState(initialData?.headerBgAlt || "");
  const [headerFgImage, setHeaderFgImage] = useState(initialData?.headerFgImage || "");
  const [headerFgAlt, setHeaderFgAlt] = useState(initialData?.headerFgAlt || "");
  const [showHeaderImages, setShowHeaderImages] = useState(
    Boolean(initialData?.headerBgImage || initialData?.headerFgImage)
  );

  // Rich Media & Interactive Builders
  const [contentImages, setContentImages] = useState<BlogContentImage[]>(
    initialData?.contentImages || []
  );
  const [youtubeVideos, setYoutubeVideos] = useState<BlogYouTubeVideo[]>(
    initialData?.youtubeVideos || []
  );
  const [uploadedVideos, setUploadedVideos] = useState<BlogUploadedVideo[]>(
    initialData?.uploadedVideos || []
  );
  const [faqs, setFaqs] = useState<BlogFAQ[]>(initialData?.faqs || []);
  const [googleFormUrl, setGoogleFormUrl] = useState(initialData?.googleFormUrl || "");
  const [customFormHtml, setCustomFormHtml] = useState(initialData?.customFormHtml || "");
  const [showMediaPanel, setShowMediaPanel] = useState(
    Boolean(
      (initialData?.contentImages?.length || 0) > 0 ||
        (initialData?.youtubeVideos?.length || 0) > 0 ||
        (initialData?.uploadedVideos?.length || 0) > 0
    )
  );
  const [showFaqFormPanel, setShowFaqFormPanel] = useState(
    Boolean(
      (initialData?.faqs?.length || 0) > 0 ||
        initialData?.googleFormUrl ||
        initialData?.customFormHtml
    )
  );

  // Publishing & Ordering
  const [status, setStatus] = useState<"draft" | "published">(
    initialData?.status === "published" ? "published" : "draft"
  );
  const [displayOrder, setDisplayOrder] = useState<string>(
    initialData?.displayOrder !== undefined ? String(initialData.displayOrder) : ""
  );
  const [readTime, setReadTime] = useState(initialData?.readTime || "3 min read");
  const [autoReadTime, setAutoReadTime] = useState(!initialData?.readTime);
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [tagInput, setTagInput] = useState("");

  // SEO & Advanced Redirects
  const [metaTitle, setMetaTitle] = useState(
    initialData?.metaTitle || initialData?.seoTitle || ""
  );
  const [metaDescription, setMetaDescription] = useState(
    initialData?.metaDescription || initialData?.seoDescription || ""
  );
  const [metaKeywords, setMetaKeywords] = useState(
    initialData?.metaKeywords || initialData?.seoKeywords || ""
  );
  const [canonicalUrl, setCanonicalUrl] = useState(initialData?.canonicalUrl || "");
  const [redirectType, setRedirectType] = useState<"none" | "301" | "302">(
    initialData?.redirectType || "none"
  );
  const [redirectUrl, setRedirectUrl] = useState(initialData?.redirectUrl || "");
  const [urlRedirects, setUrlRedirects] = useState<BlogUrlRedirect[]>(
    initialData?.urlRedirects || []
  );
  const [oldRedirectSlug, setOldRedirectSlug] = useState("");
  const [schemaMarkup, setSchemaMarkup] = useState(initialData?.schemaMarkup || "");
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const [showAdvancedSeo, setShowAdvancedSeo] = useState(
    Boolean(
      initialData?.metaKeywords ||
        initialData?.seoKeywords ||
        initialData?.canonicalUrl ||
        (initialData?.redirectType && initialData.redirectType !== "none") ||
        (initialData?.urlRedirects?.length || 0) > 0 ||
        initialData?.schemaMarkup
    )
  );

  // UI & Async states
  const [saving, setSaving] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [uploadingContentImg, setUploadingContentImg] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [contentImgLibraryOpen, setContentImgLibraryOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [draftRecoverBanner, setDraftRecoverBanner] = useState(false);
  const [youtubeUrlInput, setYoutubeUrlInput] = useState("");
  const [youtubeTitleInput, setYoutubeTitleInput] = useState("");
  const [insertMenuSectionIdx, setInsertMenuSectionIdx] = useState<number | null>(null);

  const docInputRef = useRef<HTMLInputElement>(null);
  const draftStorageKey = useMemo(
    () => `dusol_${mode}_draft_${isEditing && initialData?.id ? initialData.id : "new"}`,
    [mode, isEditing, initialData?.id]
  );

  const combinedHtml = useMemo(() => serializeSectionsToHtml(sections), [sections]);
  const displayedReadTime = useMemo(
    () => (autoReadTime ? estimateReadingTime(combinedHtml) : readTime),
    [autoReadTime, combinedHtml, readTime]
  );

  // Fetch dynamic DU SOL blog categories
  useEffect(() => {
    if (isNews) return;
    fetch("/api/admin/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.categories && Array.isArray(data.categories)) {
          const names = data.categories
            .map((c: { name?: string }) => c.name)
            .filter(Boolean) as string[];
          const merged = Array.from(new Set([...defaultCategories, ...names]));
          setCategoryOptions(merged);
        }
      })
      .catch(() => {});
  }, [isNews, defaultCategories]);

  // Check localStorage backup for new items
  useEffect(() => {
    if (isEditing) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = localStorage.getItem(draftStorageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.title || parsed?.sections?.[0]?.content) {
            setDraftRecoverBanner(true);
          }
        }
      } catch {}
    });
    return () => {
      active = false;
    };
  }, [draftStorageKey, isEditing]);

  // Auto-save to localStorage
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          draftStorageKey,
          JSON.stringify({
            title,
            slug,
            excerpt,
            sections,
            category,
            author,
            tags,
            metaTitle,
            metaDescription,
            savedAt: new Date().toISOString(),
          })
        );
      } catch {}
    }, 1200);
    return () => clearTimeout(timer);
  }, [
    hasUnsavedChanges,
    draftStorageKey,
    title,
    slug,
    excerpt,
    sections,
    category,
    author,
    tags,
    metaTitle,
    metaDescription,
  ]);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges && !saving) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [hasUnsavedChanges, saving]);

  const markDirty = () => setHasUnsavedChanges(true);

  const restoreLocalDraft = () => {
    try {
      const raw = localStorage.getItem(draftStorageKey);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.title) setTitle(d.title);
      if (d.slug) {
        setSlug(d.slug);
        setAutoSlug(false);
      }
      if (d.excerpt) setExcerpt(d.excerpt);
      if (Array.isArray(d.sections) && d.sections.length > 0) setSections(d.sections);
      if (d.category) setCategory(d.category);
      if (d.author) setAuthor(d.author);
      if (Array.isArray(d.tags)) setTags(d.tags);
      if (d.metaTitle) setMetaTitle(d.metaTitle);
      if (d.metaDescription) setMetaDescription(d.metaDescription);
      setDraftRecoverBanner(false);
      setSuccessMsg("Restored auto-saved draft from browser storage.");
    } catch {}
  };

  const handleExtractDocument = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (docInputRef.current) docInputRef.current.value = "";
    if (!file) return;

    setError(null);
    setExtracting(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/extract-document", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Document extraction failed.");
        return;
      }

      if (!title.trim() && data.title) {
        setTitle(data.title);
      }

      const extractedHtml = String(data.html || "");
      setSections((prev) => {
        if (
          prev.length === 1 &&
          !prev[0].content.replace(/<[^>]*>/g, "").trim()
        ) {
          return [{ ...prev[0], content: extractedHtml }];
        }
        return [
          ...prev,
          {
            id: `section-${Date.now()}`,
            content: extractedHtml,
            spacing: 48,
            innerSpacing: 16,
          },
        ];
      });
      markDirty();
      setSuccessMsg(`Extracted formatted content from "${file.name}".`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to extract document.");
    } finally {
      setExtracting(false);
    }
  };

  const updateSectionContent = (index: number, html: string) => {
    markDirty();
    setSections((prev) =>
      prev.map((sec, idx) => (idx === index ? { ...sec, content: html } : sec))
    );
  };

  const updateSectionSpacing = (index: number, spacing: number) => {
    markDirty();
    setSections((prev) =>
      prev.map((sec, idx) => (idx === index ? { ...sec, spacing } : sec))
    );
  };

  const addSection = () => {
    markDirty();
    setSections((prev) => [
      ...prev,
      {
        id: `section-${Date.now()}`,
        content: "",
        spacing: 48,
        innerSpacing: 16,
      },
    ]);
  };

  const removeSection = (index: number) => {
    if (sections.length <= 1) return;
    markDirty();
    setSections((prev) => prev.filter((_, idx) => idx !== index));
  };

  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    markDirty();
    setSections((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const insertSnippetIntoSection = (sectionIndex: number, snippetHtml: string) => {
    markDirty();
    setSections((prev) =>
      prev.map((sec, idx) =>
        idx === sectionIndex ? { ...sec, content: `${sec.content}\n${snippetHtml}` } : sec
      )
    );
    setInsertMenuSectionIdx(null);
  };

  const buildFaqSnippet = () => {
    const valid = faqs.filter((f) => f.question.trim() && f.answer.trim());
    const list =
      valid.length > 0
        ? valid
        : [
            {
              question: "How can I apply for DU SOL admissions?",
              answer: "Visit the official admission portal, register with your CUET/class XII details, upload documents, and pay fees online.",
            },
          ];
    const items = list
      .map(
        (f) =>
          `<div style="margin-bottom:12px;padding:12px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc;"><strong>Q: ${f.question}</strong><p style="margin:6px 0 0 0;">${f.answer}</p></div>`
      )
      .join("");
    return `<div data-blog-faq="true" style="margin:24px 0;"><h3>Frequently Asked Questions</h3>${items}</div>`;
  };

  const handleUploadContentImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    setUploadingContentImg(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data?.url) {
        setError(data?.error || "Failed to upload content image.");
        return;
      }
      markDirty();
      setContentImages((prev) => [
        ...prev,
        { id: `img-${Date.now()}`, url: data.url, alt: file.name.replace(/\.[^/.]+$/, "") },
      ]);
    } finally {
      setUploadingContentImg(false);
    }
  };

  const handleAddYouTubeVideo = () => {
    const embed = toYouTubeEmbedUrl(youtubeUrlInput);
    if (!embed) {
      setError("Invalid YouTube URL or Video ID.");
      return;
    }
    markDirty();
    setYoutubeVideos((prev) => [
      ...prev,
      {
        id: `yt-${Date.now()}`,
        url: youtubeUrlInput.trim(),
        title: youtubeTitleInput.trim() || "DU SOL Guide Video",
      },
    ]);
    setYoutubeUrlInput("");
    setYoutubeTitleInput("");
    setError(null);
  };

  const handleUploadVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const validationError = validateVideoFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setUploadingVideo(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data?.url) {
        setError(data?.error || "Video upload failed.");
        return;
      }
      markDirty();
      setUploadedVideos((prev) => [
        ...prev,
        {
          id: `vid-${Date.now()}`,
          url: data.url,
          alt: file.name.replace(/\.[^/.]+$/, ""),
          mimeType: file.type,
        },
      ]);
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleAddTag = (val: string) => {
    const clean = val.trim();
    if (!clean || tags.includes(clean)) return;
    markDirty();
    setTags([...tags, clean]);
    setTagInput("");
  };

  const handleAddUrlRedirect = () => {
    const cleanOld = normalizeSlugInput(oldRedirectSlug);
    if (!cleanOld) return;
    const targetSlug = normalizeSlugInput(slug || title) || slugify(title);
    const targetPath = targetSlug ? `${publicBasePath}/${targetSlug}` : publicBasePath;
    if (urlRedirects.some((r) => r.from === cleanOld)) return;
    markDirty();
    setUrlRedirects([
      ...urlRedirects,
      { from: cleanOld, to: targetPath },
    ]);
    setOldRedirectSlug("");
  };

  const handleGenerateSchema = () => {
    const siteUrl = getSiteUrl();
    const generated = {
      "@context": "https://schema.org",
      "@type": isNews ? "NewsArticle" : "BlogPosting",
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": `${siteUrl}${publicBasePath}/${slug || "article"}`,
      },
      headline: title.trim() || entityLabel,
      description: metaDescription.trim() || excerpt.trim() || title.trim(),
      ...(coverImage ? { image: [coverImage] } : {}),
      author: {
        "@type": "Organization",
        name: author.trim() || "DU SOL Edukyu",
      },
      publisher: {
        "@type": "Organization",
        name: "School of Open Learning - Edukyu",
        logo: {
          "@type": "ImageObject",
          url: `${siteUrl}/images/edukyu-logo.jpeg`,
        },
      },
      datePublished: initialData?.publishedAt || new Date().toISOString(),
      dateModified: new Date().toISOString(),
    };
    markDirty();
    setSchemaMarkup(JSON.stringify(generated, null, 2));
    setSchemaError(null);
  };

  const handleSubmit = async (targetStatus: "draft" | "published") => {
    setError(null);
    setSuccessMsg(null);

    if (!title.trim()) {
      setError(`Please enter a ${isNews ? "news headline" : "blog title"}.`);
      return;
    }

    const finalSlug = normalizeSlugInput(slug || title) || slugify(title);
    if (!finalSlug) {
      setError("Please provide a valid URL slug.");
      return;
    }

    let cleanedSchema = "";
    if (schemaMarkup.trim()) {
      const checked = sanitizeSchemaMarkup(schemaMarkup);
      if (!checked) {
        setSchemaError("Invalid JSON-LD Schema syntax. Fix JSON formatting before saving.");
        setError("Invalid JSON-LD Schema markup. Please check Advanced SEO.");
        return;
      }
      cleanedSchema = checked;
      setSchemaError(null);
    }

    setSaving(true);
    try {
      const payload = {
        id: isEditing ? initialData?.id : undefined,
        title: title.trim(),
        slug: finalSlug,
        excerpt: excerpt.trim(),
        content: combinedHtml,
        sections,
        category,
        author: author.trim() || (isNews ? "DU SOL News Desk" : "DU SOL Editorial Team"),
        featuredImage: coverImage.trim(),
        coverImage: coverImage.trim(),
        coverImageAlt: coverImageAlt.trim(),
        headerBgImage: headerBgImage.trim(),
        headerBgAlt: headerBgAlt.trim(),
        headerFgImage: headerFgImage.trim(),
        headerFgAlt: headerFgAlt.trim(),
        contentImages,
        youtubeVideos,
        uploadedVideos,
        faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
        googleFormUrl: googleFormUrl.trim(),
        customFormHtml: customFormHtml.trim(),
        status: targetStatus,
        published: targetStatus === "published",
        displayOrder: displayOrder.trim() !== "" ? Number(displayOrder) : undefined,
        readTime: displayedReadTime.trim() || estimateReadingTime(combinedHtml),
        tags,
        metaTitle: metaTitle.trim(),
        metaDescription: metaDescription.trim(),
        metaKeywords: metaKeywords.trim(),
        seoTitle: metaTitle.trim(),
        seoDescription: metaDescription.trim(),
        seoKeywords: metaKeywords.trim(),
        canonicalUrl: sanitizeSafeUrl(canonicalUrl) || canonicalUrl.trim(),
        redirectType,
        redirectUrl: redirectType !== "none" ? redirectUrl.trim() : "",
        urlRedirects,
        schemaMarkup: cleanedSchema,
      };

      const url = isEditing && initialData?.id ? `${apiBase}/${initialData.id}` : apiBase;
      const method = isEditing && initialData?.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || `Failed to save ${entityLabel.toLowerCase()}.`);
        return;
      }

      try {
        localStorage.removeItem(draftStorageKey);
      } catch {}
      setHasUnsavedChanges(false);
      setStatus(targetStatus);
      setSuccessMsg(
        targetStatus === "published"
          ? `${entityLabel} published live to DU SOL Portal!`
          : `${entityLabel} saved as draft.`
      );

      if (!isEditing && data.id) {
        router.push(`${adminBasePath}/${data.id}/edit`);
      }
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const copySnippet = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Sticky Top Action Bar */}
      <div className="sticky top-16 z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-slate-50/90 backdrop-blur-md border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={adminBasePath}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 text-xs font-bold shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                {isEditing ? `Edit ${entityLabel}` : `Create ${entityLabel}`}
              </h2>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  status === "published"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {status}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              URL: {publicBasePath}/{slug || "auto-generated-slug"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Document Extract Button */}
          <input
            ref={docInputRef}
            type="file"
            accept=".docx,.doc,.pdf,.txt,.md,.html,.htm"
            onChange={handleExtractDocument}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => docInputRef.current?.click()}
            disabled={extracting}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-bold cursor-pointer"
          >
            {extracting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileText className="w-3.5 h-3.5" />
            )}
            <span>{extracting ? "Extracting..." : "Import PDF / Word"}</span>
          </button>

          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#652a7c]" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSubmit("draft")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSubmit("published")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#652a7c] hover:bg-[#522166] text-white text-xs font-bold shadow-md shadow-[#652a7c]/20 cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Globe className="w-3.5 h-3.5" />
            )}
            <span>{status === "published" ? "Update Live" : "Publish Live"}</span>
          </button>
        </div>
      </div>

      {/* Banners */}
      {draftRecoverBanner && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-amber-800 font-semibold">
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>An unsaved local draft was found in this browser.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={restoreLocalDraft}
              className="px-3 py-1 rounded-lg bg-amber-600 text-white text-xs font-bold cursor-pointer"
            >
              Restore Draft
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(draftStorageKey);
                setDraftRecoverBanner(false);
              }}
              className="px-2.5 py-1 rounded-lg border border-amber-300 text-amber-700 text-xs font-semibold cursor-pointer"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
          {status === "published" && slug && (
            <Link
              href={`${publicBasePath}/${slug}`}
              target="_blank"
              className="underline text-xs font-bold shrink-0"
            >
              View Live Page →
            </Link>
          )}
        </div>
      )}

      {/* Main 2-Column Builder Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* LEFT COLUMN (2/3): Title, Slug, Excerpt, Multi-Section Content, Media, FAQs, Forms, SEO */}
        <div className="lg:col-span-2 space-y-6">
          {/* Core Identity Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isNews ? "News Headline *" : "Article Title *"}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  markDirty();
                  const nextTitle = e.target.value;
                  setTitle(nextTitle);
                  if (autoSlug) {
                    setSlug(slugify(nextTitle));
                  }
                }}
                placeholder={
                  isNews
                    ? "e.g., DU SOL Admission 2026 Last Date Extended for UG & PG Courses"
                    : "e.g., Complete DU SOL MBA Admission Guide 2026: Eligibility, Fees & Syllabus"
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#652a7c] focus:ring-2 focus:ring-[#652a7c]/10 outline-none text-base font-bold text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    URL Slug
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoSlug(false);
                      setSlug(slugify(title));
                    }}
                    className="text-[11px] font-semibold text-[#652a7c] hover:underline cursor-pointer"
                  >
                    Regenerate from Title
                  </button>
                </div>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 overflow-hidden focus-within:border-[#652a7c] focus-within:bg-white">
                  <span className="px-3 py-2.5 text-xs text-slate-400 font-mono border-r border-slate-200 shrink-0">
                    {publicBasePath}/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      markDirty();
                      setAutoSlug(false);
                      setSlug(normalizeSlugInput(e.target.value));
                    }}
                    placeholder="article-url-slug"
                    className="w-full px-3 py-2.5 bg-transparent outline-none text-xs font-mono text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Short Excerpt / Summary
                </label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => {
                    markDirty();
                    setExcerpt(e.target.value);
                  }}
                  placeholder="Brief 1-2 line summary shown on cards and social previews..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-[#652a7c] outline-none text-xs text-slate-800 resize-y"
                />
              </div>
            </div>
          </div>

          {/* Multi-Section Content Builder */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#652a7c]" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Article Sections ({sections.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={addSection}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 text-[#652a7c] hover:bg-purple-100 border border-purple-200 text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Content Section
              </button>
            </div>

            {sections.map((section, idx) => (
              <div
                key={section.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#652a7c]/10 text-[#652a7c] text-xs font-extrabold">
                      Section {idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span>Bottom Spacing:</span>
                      <input
                        type="number"
                        min={0}
                        max={200}
                        step={8}
                        value={section.spacing ?? 48}
                        onChange={(e) => updateSectionSpacing(idx, Number(e.target.value) || 0)}
                        className="w-16 px-2 py-1 rounded-lg border border-slate-200 text-xs text-center font-mono"
                      />
                      <span>px</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 relative">
                    <button
                      type="button"
                      onClick={() =>
                        setInsertMenuSectionIdx(insertMenuSectionIdx === idx ? null : idx)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-[#652a7c] text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Insert Component
                    </button>

                    {insertMenuSectionIdx === idx && (
                      <div className="absolute right-0 top-full mt-1.5 z-30 w-56 bg-white rounded-xl border border-slate-200 shadow-xl p-1.5 space-y-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            insertSnippetIntoSection(
                              idx,
                              `<table><thead><tr><th>Particulars</th><th>DU SOL Details</th></tr></thead><tbody><tr><td>Eligibility</td><td>10+2 / Graduation from recognized board</td></tr><tr><td>Mode</td><td>Open &amp; Distance Learning (ODL)</td></tr></tbody></table><p></p>`
                            )
                          }
                          className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-[#652a7c] flex items-center gap-2 cursor-pointer"
                        >
                          <TableIcon className="w-3.5 h-3.5" />
                          Insert Comparison Table
                        </button>
                        <button
                          type="button"
                          onClick={() => insertSnippetIntoSection(idx, buildFaqSnippet())}
                          className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-[#652a7c] flex items-center gap-2 cursor-pointer"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          Insert FAQ Block
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            insertSnippetIntoSection(idx, customFormHtml.trim() || DEFAULT_FORM_HTML)
                          }
                          className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-[#652a7c] flex items-center gap-2 cursor-pointer"
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          Insert Enquiry Form Block
                        </button>
                        {googleFormUrl.trim() && normalizeGoogleFormEmbedUrl(googleFormUrl) && (
                          <button
                            type="button"
                            onClick={() =>
                              insertSnippetIntoSection(
                                idx,
                                `<iframe src="${normalizeGoogleFormEmbedUrl(
                                  googleFormUrl
                                )}" title="Google Form" width="100%" height="520"></iframe><p></p>`
                              )
                            }
                            className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-[#652a7c] flex items-center gap-2 cursor-pointer"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            Embed Google Form
                          </button>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                      title="Move Section Up"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === sections.length - 1}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                      title="Move Section Down"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    {sections.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSection(idx)}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                        title="Delete Section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <RichTextEditor
                  value={section.content}
                  onChange={(html) => updateSectionContent(idx, html)}
                  placeholder={`Write section ${idx + 1} content, headings, tables, or paste from Google Docs/Word...`}
                  minHeightClass={sections.length > 1 ? "min-h-[260px]" : "min-h-[420px]"}
                />
              </div>
            ))}
          </div>

          {/* Content Images & Videos Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => setShowMediaPanel(!showMediaPanel)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <VideoIcon className="w-4 h-4 text-[#652a7c]" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Videos & Gallery Assets
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    YouTube videos ({youtubeVideos.length}), Uploaded videos ({uploadedVideos.length}
                    ), Gallery images ({contentImages.length})
                  </p>
                </div>
              </div>
              {showMediaPanel ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showMediaPanel && (
              <div className="p-5 border-t border-slate-100 space-y-6">
                {/* YouTube Videos */}
                <div className="space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <PlayCircle className="w-3.5 h-3.5 text-rose-600" />
                    YouTube Videos
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    <input
                      type="text"
                      value={youtubeUrlInput}
                      onChange={(e) => setYoutubeUrlInput(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-[#652a7c]"
                    />
                    <input
                      type="text"
                      value={youtubeTitleInput}
                      onChange={(e) => setYoutubeTitleInput(e.target.value)}
                      placeholder="Optional Title"
                      className="sm:col-span-1 px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
                    />
                    <button
                      type="button"
                      onClick={handleAddYouTubeVideo}
                      className="px-3 py-2 rounded-xl bg-[#652a7c] text-white text-xs font-bold hover:bg-[#522166] cursor-pointer"
                    >
                      Add Video
                    </button>
                  </div>
                  {youtubeVideos.length > 0 && (
                    <div className="space-y-2">
                      {youtubeVideos.map((v, i) => (
                        <div
                          key={v.id || i}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-slate-800 truncate">{v.title || "YouTube Video"}</p>
                            <p className="text-[11px] text-slate-500 font-mono truncate">{v.url}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setYoutubeVideos((prev) => prev.filter((_, idx) => idx !== i))
                            }
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Direct Uploaded Videos */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                      Direct Uploaded Videos (MP4 / WebM / MOV, max 4MB)
                    </h4>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 text-[#652a7c] hover:bg-purple-100 text-xs font-bold cursor-pointer">
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>{uploadingVideo ? "Uploading..." : "Upload Video"}</span>
                      <input
                        type="file"
                        accept={ALLOWED_VIDEO_ACCEPT}
                        className="hidden"
                        onChange={handleUploadVideoFile}
                      />
                    </label>
                  </div>
                  {uploadedVideos.map((vid, i) => (
                    <div
                      key={vid.id || i}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-slate-700 truncate">{vid.url}</p>
                        <input
                          type="text"
                          value={vid.alt || ""}
                          onChange={(e) =>
                            setUploadedVideos((prev) =>
                              prev.map((item, idx) =>
                                idx === i ? { ...item, alt: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Video alt / caption..."
                          className="mt-1 w-full px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setUploadedVideos((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Gallery / Content Images */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-[#652a7c]" />
                      Gallery & Content Images
                    </h4>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setContentImgLibraryOpen(true)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <FolderOpen className="w-3.5 h-3.5 text-[#652a7c]" />
                        Pick from Library
                      </button>
                      <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#652a7c] text-white text-xs font-bold cursor-pointer">
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>{uploadingContentImg ? "Uploading..." : "Upload Image"}</span>
                        <input
                          type="file"
                          accept={ALLOWED_IMAGE_ACCEPT}
                          className="hidden"
                          onChange={handleUploadContentImage}
                        />
                      </label>
                    </div>
                  </div>
                  {contentImages.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {contentImages.map((img, i) => (
                        <div
                          key={img.id || i}
                          className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.url}
                            alt={img.alt || "Asset"}
                            className="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <input
                              type="text"
                              value={img.alt}
                              onChange={(e) =>
                                setContentImages((prev) =>
                                  prev.map((item, idx) =>
                                    idx === i ? { ...item, alt: e.target.value } : item
                                  )
                                )
                              }
                              placeholder="Image alt text"
                              className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px]"
                            />
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => copySnippet(`img-${i}`, img.url)}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-[#652a7c] hover:underline cursor-pointer"
                              >
                                {copiedId === `img-${i}` ? (
                                  <Check className="w-3 h-3" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                                {copiedId === `img-${i}` ? "Copied URL" : "Copy URL"}
                              </button>
                              <span className="text-slate-300">·</span>
                              <button
                                type="button"
                                onClick={() =>
                                  insertSnippetIntoSection(
                                    0,
                                    `<img src="${img.url}" alt="${img.alt || title}" /><p></p>`
                                  )
                                }
                                className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer"
                              >
                                Insert in S1
                              </button>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setContentImages((prev) => prev.filter((_, idx) => idx !== i))
                            }
                            className="p-1 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* FAQs & Embedded Forms Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => setShowFaqFormPanel(!showFaqFormPanel)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <HelpCircle className="w-4 h-4 text-[#652a7c]" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    FAQs & Forms Builder
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Structured FAQs ({faqs.length} items with automatic FAQ JSON-LD) + Google/HTML
                    Form
                  </p>
                </div>
              </div>
              {showFaqFormPanel ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showFaqFormPanel && (
              <div className="p-5 border-t border-slate-100 space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                      Frequently Asked Questions ({faqs.length})
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        markDirty();
                        setFaqs([...faqs, { question: "", answer: "" }]);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-purple-50 text-[#652a7c] hover:bg-purple-100 text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add FAQ
                    </button>
                  </div>
                  {faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 relative"
                    >
                      <button
                        type="button"
                        onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                        className="absolute top-2.5 right-2.5 p-1 rounded-lg text-rose-500 hover:bg-rose-100 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => {
                          markDirty();
                          setFaqs(
                            faqs.map((f, i) =>
                              i === idx ? { ...f, question: e.target.value } : f
                            )
                          );
                        }}
                        placeholder={`Question ${idx + 1}...`}
                        className="w-full pr-8 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                      />
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => {
                          markDirty();
                          setFaqs(
                            faqs.map((f, i) =>
                              i === idx ? { ...f, answer: e.target.value } : f
                            )
                          );
                        }}
                        placeholder="Clear answer for DU SOL students..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs resize-y"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Google Form URL (optional)
                    </label>
                    <input
                      type="text"
                      value={googleFormUrl}
                      onChange={(e) => {
                        markDirty();
                        setGoogleFormUrl(e.target.value);
                      }}
                      placeholder="https://docs.google.com/forms/d/e/.../viewform"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-[#652a7c]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Custom HTML Form Snippet (optional)
                    </label>
                    <textarea
                      rows={2}
                      value={customFormHtml}
                      onChange={(e) => {
                        markDirty();
                        setCustomFormHtml(e.target.value);
                      }}
                      placeholder="<form>...</form>"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-[#652a7c]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* SEO & Redirects Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#652a7c]" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Search Engine Optimization (SEO)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAdvancedSeo(!showAdvancedSeo)}
                className="text-xs font-bold text-[#652a7c] hover:underline cursor-pointer"
              >
                {showAdvancedSeo ? "Hide Advanced SEO" : "Advanced SEO, Redirects & Schema →"}
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-bold text-slate-700">Meta Title</label>
                  <span
                    className={`font-mono ${
                      metaTitle.length > 60 ? "text-amber-600" : "text-slate-400"
                    }`}
                  >
                    {metaTitle.length} / 60
                  </span>
                </div>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => {
                    markDirty();
                    setMetaTitle(e.target.value);
                  }}
                  placeholder={title || "SEO Meta Title..."}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#652a7c] outline-none text-xs sm:text-sm"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-bold text-slate-700">Meta Description</label>
                  <span
                    className={`font-mono ${
                      metaDescription.length > 160 ? "text-amber-600" : "text-slate-400"
                    }`}
                  >
                    {metaDescription.length} / 160
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={metaDescription}
                  onChange={(e) => {
                    markDirty();
                    setMetaDescription(e.target.value);
                  }}
                  placeholder={excerpt || "Compelling search snippet for Google results..."}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-[#652a7c] outline-none text-xs sm:text-sm resize-y"
                />
              </div>

              {/* SERP Snippet Preview */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Google Search Preview
                </div>
                <div className="text-xs text-emerald-700 truncate">
                  https://dusoladmission.edukyu.com{publicBasePath}/{slug || "article-slug"}
                </div>
                <div className="text-sm font-bold text-blue-700 truncate">
                  {metaTitle || title || "DU SOL Article Title"}
                </div>
                <div className="text-xs text-slate-600 line-clamp-2">
                  {metaDescription ||
                    excerpt ||
                    "Read official Delhi University School of Open Learning (DU SOL) updates, dates, fees, and guidance."}
                </div>
              </div>
            </div>

            {showAdvancedSeo && (
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Meta Keywords (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={metaKeywords}
                      onChange={(e) => {
                        markDirty();
                        setMetaKeywords(e.target.value);
                      }}
                      placeholder="du sol admission 2026, sol exam, mba sol"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Canonical URL (optional)
                    </label>
                    <input
                      type="text"
                      value={canonicalUrl}
                      onChange={(e) => {
                        markDirty();
                        setCanonicalUrl(e.target.value);
                      }}
                      placeholder={`https://dusoladmission.edukyu.com${publicBasePath}/${slug || "..."}`}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-[#652a7c]"
                    />
                  </div>
                </div>

                {/* Page Redirects */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Article Redirect
                    </label>
                    <select
                      value={redirectType}
                      onChange={(e) =>
                        setRedirectType(e.target.value as "none" | "301" | "302")
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                    >
                      <option value="none">No Redirect (Serve Normally)</option>
                      <option value="301">301 Permanent Redirect</option>
                      <option value="302">302 Temporary Redirect</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Target Redirect URL / Path
                    </label>
                    <input
                      type="text"
                      disabled={redirectType === "none"}
                      value={redirectUrl}
                      onChange={(e) => setRedirectUrl(e.target.value)}
                      placeholder="/blogs/new-slug or https://..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono disabled:opacity-50"
                    />
                  </div>
                </div>

                {/* Old Slug to New Slug Redirects */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Old-to-New URL Redirects (auto-301 to this slug)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={oldRedirectSlug}
                      onChange={(e) => setOldRedirectSlug(e.target.value)}
                      placeholder="old-deprecated-slug"
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={handleAddUrlRedirect}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold cursor-pointer"
                    >
                      Add Old Slug
                    </button>
                  </div>
                  {urlRedirects.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {urlRedirects.map((r) => (
                        <span
                          key={r.from}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-mono text-slate-700"
                        >
                          <span>/{r.from} → {r.to}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setUrlRedirects(urlRedirects.filter((x) => x.from !== r.from))
                            }
                            className="text-rose-500 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* JSON-LD Schema Markup */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">
                      JSON-LD Schema Markup
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateSchema}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#652a7c] hover:underline cursor-pointer"
                    >
                      <Code2 className="w-3 h-3" />
                      Auto-Generate {isNews ? "NewsArticle" : "BlogPosting"} Schema
                    </button>
                  </div>
                  <textarea
                    rows={5}
                    value={schemaMarkup}
                    onChange={(e) => {
                      markDirty();
                      setSchemaMarkup(e.target.value);
                      setSchemaError(null);
                    }}
                    placeholder='{ "@context": "https://schema.org", "@type": "BlogPosting", ... }'
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-950 text-emerald-300 font-mono text-xs outline-none focus:border-[#652a7c]"
                  />
                  {schemaError && (
                    <p className="text-xs text-rose-600 font-semibold">{schemaError}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (1/3): Publishing Metadata, Cover Image, Header Banners, Tags */}
        <div className="space-y-6">
          {/* Classification & Publishing Settings */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Publishing & Classification
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => {
                  markDirty();
                  setCategory(e.target.value);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-[#652a7c]"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Author Name</label>
              <input
                type="text"
                value={author}
                onChange={(e) => {
                  markDirty();
                  setAuthor(e.target.value);
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm outline-none focus:border-[#652a7c]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">Read Time</label>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoReadTime(true);
                      setReadTime(estimateReadingTime(combinedHtml));
                    }}
                    className="text-[10px] font-bold text-[#652a7c] hover:underline cursor-pointer"
                  >
                    Auto
                  </button>
                </div>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={displayedReadTime}
                    onChange={(e) => {
                      setAutoReadTime(false);
                      setReadTime(e.target.value);
                    }}
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  value={displayOrder}
                  onChange={(e) => {
                    markDirty();
                    setDisplayOrder(e.target.value);
                  }}
                  placeholder="Optional (1, 2...)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
                />
              </div>
            </div>
          </div>

          {/* Cover Image & Alt Text */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <ImageUploader
              value={coverImage}
              onChange={(url) => {
                markDirty();
                setCoverImage(url);
              }}
              label="Cover / Featured Image"
            />
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Cover Image Alt Text
              </label>
              <input
                type="text"
                value={coverImageAlt}
                onChange={(e) => {
                  markDirty();
                  setCoverImageAlt(e.target.value);
                }}
                placeholder="Descriptive alt text for SEO..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
              />
            </div>

            {/* Optional Dual-Layer Header Banner */}
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowHeaderImages(!showHeaderImages)}
                className="w-full flex items-center justify-between text-xs font-bold text-[#652a7c] py-1 cursor-pointer"
              >
                <span>Header Banner Images (Optional)</span>
                {showHeaderImages ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {showHeaderImages && (
                <div className="mt-3 space-y-4">
                  <div className="space-y-2">
                    <ImageUploader
                      value={headerBgImage}
                      onChange={(url) => {
                        markDirty();
                        setHeaderBgImage(url);
                      }}
                      label="Header Background"
                    />
                    <input
                      type="text"
                      value={headerBgAlt}
                      onChange={(e) => setHeaderBgAlt(e.target.value)}
                      placeholder="Background alt text"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <ImageUploader
                      value={headerFgImage}
                      onChange={(url) => {
                        markDirty();
                        setHeaderFgImage(url);
                      }}
                      label="Header Foreground Badge / Poster"
                    />
                    <input
                      type="text"
                      value={headerFgAlt}
                      onChange={(e) => setHeaderFgAlt(e.target.value)}
                      placeholder="Foreground alt text"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tags */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Tags & Topics
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTag(tagInput);
                  }
                }}
                placeholder="Type tag + Enter"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
              />
              <button
                type="button"
                onClick={() => handleAddTag(tagInput)}
                className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
              >
                Add
              </button>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-[#652a7c] border border-purple-200 text-xs font-bold"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => setTags(tags.filter((t) => t !== tag))}
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-slate-100">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Suggested DU SOL Tags
              </p>
              <div className="flex flex-wrap gap-1">
                {PRESET_BLOG_TAGS.filter((t) => !tags.includes(t))
                  .slice(0, 10)
                  .map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleAddTag(preset)}
                      className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-purple-50 text-slate-600 hover:text-[#652a7c] text-[10px] font-semibold cursor-pointer"
                    >
                      + {preset}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <MediaLibraryModal
        open={contentImgLibraryOpen}
        onClose={() => setContentImgLibraryOpen(false)}
        onSelect={(url) => {
          markDirty();
          setContentImages((prev) => [
            ...prev,
            { id: `img-${Date.now()}`, url, alt: title || "DU SOL Image" },
          ]);
        }}
        title="Add Gallery Image"
      />

      <BlogPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={title}
        slug={slug}
        status={status}
        category={category}
        readTime={displayedReadTime}
        author={author}
        coverImage={coverImage}
        coverImageAlt={coverImageAlt}
        headerBgImage={headerBgImage}
        headerBgAlt={headerBgAlt}
        headerFgImage={headerFgImage}
        headerFgAlt={headerFgAlt}
        excerpt={excerpt}
        content={combinedHtml}
        tags={tags}
        youtubeVideos={youtubeVideos}
        uploadedVideos={uploadedVideos}
        faqs={faqs}
        customFormHtml={customFormHtml}
        googleFormUrl={googleFormUrl}
        showPublicLink={isEditing && status === "published"}
        mode={mode}
      />
    </div>
  );
}
