import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import {
  getNewsBySlug,
  getNewsRedirectBySlug,
  getAllNews,
} from "@/lib/firestore-cms";
import {
  Calendar,
  Clock,
  Tag,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Mail,
  ChevronRight,
  HelpCircle,
} from "lucide-react";
import { AdmissionForm } from "@/components/admission/AdmissionForm";
import { sanitizePublicHtml, sanitizeSafeUrl } from "@/lib/sanitize";
import { estimateReadingTime } from "@/lib/blog-constants";
import {
  inferVideoMimeType,
  normalizeGoogleFormEmbedUrl,
  toYouTubeEmbedUrl,
} from "@/lib/blog-media";
import { getSiteUrl } from "@/lib/url-mappings";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const news = await getNewsBySlug(slug, true);

  if (!news) {
    return {
      title: "News Not Found | DU SOL",
    };
  }

  const title = news.metaTitle || news.seoTitle || `${news.title} | DU SOL News`;
  const description =
    news.metaDescription ||
    news.seoDescription ||
    news.excerpt ||
    "Official DU SOL news notification, dates, and student guidance.";
  const keywordsStr = news.metaKeywords || news.seoKeywords;
  const image = news.coverImage || news.featuredImage;

  return {
    title,
    description,
    keywords: keywordsStr ? keywordsStr.split(",").map((k) => k.trim()) : undefined,
    alternates: news.canonicalUrl ? { canonical: news.canonicalUrl } : undefined,
    openGraph: {
      title,
      description,
      images: image ? [{ url: image }] : undefined,
      type: "article",
      publishedTime: news.publishedAt || news.createdAt,
      authors: [news.author],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function NewsDetailPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  const news = await getNewsBySlug(slug, isPreview);

  if (!news) {
    const redirectTarget = await getNewsRedirectBySlug(slug);
    if (redirectTarget) {
      if (redirectTarget.type === "302") {
        redirect(redirectTarget.to);
      }
      permanentRedirect(redirectTarget.to);
    }
    notFound();
  }

  if (!isPreview && news.redirectType && news.redirectType !== "none" && news.redirectUrl) {
    const safeTarget = sanitizeSafeUrl(news.redirectUrl) || news.redirectUrl;
    if (news.redirectType === "301") {
      permanentRedirect(safeTarget);
    } else if (news.redirectType === "302") {
      redirect(safeTarget);
    }
  }

  const allNews = await getAllNews(true);
  const relatedNews = allNews.filter((n) => n.id !== news.id).slice(0, 3);
  const readingTime = news.readTime || estimateReadingTime(news.content);
  const coverImage = news.coverImage || news.featuredImage;
  const keywordsStr = news.metaKeywords || news.seoKeywords;

  let schemaContent = "";
  if (news.schemaMarkup && news.schemaMarkup.trim()) {
    schemaContent = news.schemaMarkup
      .replace(/<script[^>]*>/gi, "")
      .replace(/<\/script>/gi, "")
      .trim();
  } else {
    const siteUrl = getSiteUrl();
    schemaContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": `${siteUrl}/news/${news.slug}`,
      },
      headline: news.title,
      description: news.metaDescription || news.seoDescription || news.excerpt || "DU SOL News",
      ...(coverImage ? { image: [coverImage] } : {}),
      author: {
        "@type": "Organization",
        name: news.author || "DU SOL News Desk",
      },
      publisher: {
        "@type": "Organization",
        name: "School of Open Learning, University of Delhi",
        logo: {
          "@type": "ImageObject",
          url: `${siteUrl}/images/edukyu-logo.jpeg`,
        },
      },
      datePublished: news.publishedAt || news.createdAt,
      dateModified: news.updatedAt || news.publishedAt || news.createdAt,
      ...(news.category ? { articleSection: news.category } : {}),
      ...(keywordsStr ? { keywords: keywordsStr } : {}),
    });
  }

  const validFaqs = (news.faqs || []).filter((f) => f.question.trim() && f.answer.trim());
  const faqSchema =
    validFaqs.length > 0
      ? JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: validFaqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        })
      : "";

  const extraYoutube = (news.youtubeVideos || []).filter((v) => {
    const embed = toYouTubeEmbedUrl(v.url);
    return embed && !news.content.includes(embed);
  });

  const extraUploadedVideos = (news.uploadedVideos || []).filter(
    (v) => v.url && !news.content.includes(v.url)
  );

  const googleEmbed = news.googleFormUrl
    ? normalizeGoogleFormEmbedUrl(news.googleFormUrl)
    : null;

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col">
      {schemaContent && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaContent }}
        />
      )}
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: faqSchema }}
        />
      )}

      {news.status === "draft" && (
        <div className="bg-amber-400 text-slate-950 px-4 py-2 text-center text-xs font-bold tracking-wide">
          ⚠️ Admin Preview Mode — This news notification is currently a Draft.
        </div>
      )}

      <section className="bg-white border-b border-slate-200/80 py-3.5">
        <div className="site-container">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-slate-500 font-medium"
          >
            <Link href="/" className="hover:text-[#652a7c] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <Link href="/news" className="hover:text-[#652a7c] transition-colors">
              News &amp; Notices
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-slate-800 truncate max-w-[200px] sm:max-w-md font-semibold">
              {news.title}
            </span>
          </nav>
        </div>
      </section>

      <section className="py-8 sm:py-12 flex-1">
        <div className="site-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            <article className="lg:col-span-8 min-w-0 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-10 lg:p-12 border border-slate-200/80 shadow-xs space-y-6 sm:space-y-7">
              <div className="flex flex-wrap items-center gap-3">
                {news.category && (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-xs font-bold">
                    {news.category}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{readingTime}</span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {news.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 py-3 border-y border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#652a7c] to-purple-800 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {news.author ? news.author.charAt(0).toUpperCase() : "N"}
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block">
                      {news.author || "DU SOL News Desk"}
                    </span>
                    <span className="text-[11px] text-slate-400">Official Notification Desk</span>
                  </div>
                </div>
                <span className="text-slate-200 hidden sm:inline">•</span>
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>
                    {new Date(news.publishedAt || news.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {(news.headerBgImage || news.headerFgImage) && (
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center">
                  {news.headerBgImage && (
                    <Image
                      src={news.headerBgImage}
                      alt={news.headerBgAlt || news.title}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  )}
                  {news.headerFgImage && (
                    <div className="relative z-10 max-w-[65%] max-h-[75%] p-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={news.headerFgImage}
                        alt={news.headerFgAlt || news.title}
                        className="max-h-60 w-auto rounded-xl shadow-2xl object-contain"
                      />
                    </div>
                  )}
                </div>
              )}

              {coverImage && (
                <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm bg-slate-100/60 flex items-center justify-center w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImage}
                    alt={news.coverImageAlt || news.title}
                    className="w-full h-auto max-h-[560px] object-contain rounded-2xl block mx-auto"
                    loading="eager"
                  />
                </div>
              )}

              {news.excerpt && (
                <div className="p-5 rounded-2xl bg-purple-50/70 border-l-4 border-[#652a7c] text-slate-800 text-sm sm:text-base leading-relaxed font-medium">
                  {news.excerpt}
                </div>
              )}

              <div
                className="prose-content text-slate-800 text-sm sm:text-base leading-relaxed space-y-4 [&_iframe]:w-full [&_iframe]:aspect-video [&_iframe]:rounded-xl [&_video]:w-full [&_video]:rounded-xl"
                dangerouslySetInnerHTML={{ __html: sanitizePublicHtml(news.content) }}
              />

              {(extraYoutube.length > 0 || extraUploadedVideos.length > 0) && (
                <div className="space-y-4 pt-6 border-t border-slate-100">
                  <h2 className="text-lg font-extrabold text-slate-900">Video Updates</h2>
                  <div className="space-y-5">
                    {extraYoutube.map((video, idx) => {
                      const embed = toYouTubeEmbedUrl(video.url);
                      if (!embed) return null;
                      return (
                        <div key={video.id || idx} className="space-y-2">
                          {video.title && (
                            <p className="text-sm font-bold text-slate-800">{video.title}</p>
                          )}
                          <div className="aspect-video w-full rounded-2xl overflow-hidden border border-slate-200 bg-black">
                            <iframe
                              src={embed}
                              title={video.title || `DU SOL News Video ${idx + 1}`}
                              className="w-full h-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        </div>
                      );
                    })}
                    {extraUploadedVideos.map((video, idx) => (
                      <div key={video.id || idx} className="space-y-1.5">
                        <video
                          controls
                          preload="metadata"
                          playsInline
                          aria-label={video.alt || `News Video ${idx + 1}`}
                          className="w-full rounded-2xl border border-slate-200 bg-black"
                        >
                          <source
                            src={video.url}
                            type={inferVideoMimeType(video.url, video.mimeType)}
                          />
                        </video>
                        {video.alt && <p className="text-xs text-slate-500">{video.alt}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {validFaqs.length > 0 && !news.content.includes('data-blog-faq="true"') && (
                <div className="space-y-4 pt-6 border-t border-slate-100">
                  <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-[#652a7c]" />
                    <span>Frequently Asked Questions</span>
                  </h2>
                  <div className="space-y-3">
                    {validFaqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5"
                      >
                        <h3 className="text-sm sm:text-base font-bold text-slate-900">
                          {faq.question}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {googleEmbed && !news.content.includes(googleEmbed) && (
                <div className="pt-6 border-t border-slate-100 space-y-3">
                  <h2 className="text-lg font-extrabold text-slate-900">Enquiry Form</h2>
                  <iframe
                    src={googleEmbed}
                    title="Student Enquiry Form"
                    className="w-full h-[520px] rounded-2xl border border-slate-200"
                  />
                </div>
              )}

              {news.customFormHtml?.trim() && !news.content.includes("<form") && (
                <div
                  className="pt-6 border-t border-slate-100"
                  dangerouslySetInnerHTML={{ __html: sanitizePublicHtml(news.customFormHtml) }}
                />
              )}

              {news.tags && news.tags.length > 0 && (
                <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-[#652a7c]" />
                    <span>Tags:</span>
                  </span>
                  {news.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </article>

            <aside className="lg:col-span-4 w-full self-stretch">
              <div
                id="sidebar-form"
                className="lg:sticky lg:top-20 z-30 space-y-4 max-h-[calc(100vh-5.5rem)] overflow-y-auto pr-0.5"
              >
                <AdmissionForm
                  formTitle="DU SOL Admission Helpdesk 2026"
                  formSubtitle="Get Official Alerts & Free Counseling"
                  source="news_sidebar"
                  sourceName={`News: ${news.title}`}
                />

                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Why DU SOL Counseling?</span>
                  </h4>
                  <ul className="space-y-2.5 text-xs text-slate-600">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Instant exam date sheet, hall ticket &amp; admission deadline alerts.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Verified guidance for UG, PG &amp; MBA registrations.</span>
                    </li>
                  </ul>
                </div>

                <div className="bg-gradient-to-br from-purple-50 via-white to-indigo-50/40 rounded-2xl p-5 border border-purple-100 shadow-xs space-y-2.5">
                  <h4 className="text-xs font-bold text-[#652a7c] uppercase tracking-wider flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-[#652a7c]" />
                    <span>Official DU SOL Helplines</span>
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 font-bold text-slate-800">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      <span>011-29572513 / 011-29572514</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Mail className="w-3.5 h-3.5 text-[#652a7c] shrink-0" />
                      <span className="font-semibold text-slate-700">ssc@du.ac.in</span>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {relatedNews.length > 0 && (
        <section className="py-12 bg-white border-t border-slate-200/80">
          <div className="site-container">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-xs font-bold text-[#652a7c] uppercase tracking-wider">
                  More Bulletins
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                  Other Recent DU SOL Notifications
                </h3>
              </div>
              <Link
                href="/news"
                className="text-xs font-bold text-[#652a7c] hover:text-purple-900 inline-flex items-center gap-1"
              >
                <span>View All News</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedNews.map((item) => (
                <Link
                  key={item.id}
                  href={`/news/${item.slug}`}
                  className="bg-slate-50 hover:bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-purple-300 hover:shadow-lg transition-all group flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 mb-2 block">
                      {item.category || "Notice"}
                    </span>
                    <h4 className="text-base font-bold text-slate-900 group-hover:text-[#652a7c] leading-snug line-clamp-2">
                      {item.title}
                    </h4>
                  </div>
                  <div className="mt-5 pt-3.5 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-[#652a7c]">
                    <span>Read Notice</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
