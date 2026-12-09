import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import {
  getBlogBySlug,
  getBlogRedirectBySlug,
  getAllBlogs,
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
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug, true);

  if (!blog) {
    return {
      title: "Article Not Found | DU SOL",
    };
  }

  const title = blog.metaTitle || blog.seoTitle || `${blog.title} | DU SOL Admission Portal`;
  const description =
    blog.metaDescription ||
    blog.seoDescription ||
    blog.excerpt ||
    "Read official DU SOL admission guides and academic updates.";
  const keywordsStr = blog.metaKeywords || blog.seoKeywords;
  const image = blog.coverImage || blog.featuredImage;

  return {
    title,
    description,
    keywords: keywordsStr ? keywordsStr.split(",").map((k) => k.trim()) : undefined,
    alternates: blog.canonicalUrl ? { canonical: blog.canonicalUrl } : undefined,
    openGraph: {
      title: blog.metaTitle || blog.seoTitle || blog.title,
      description,
      images: image ? [{ url: image }] : undefined,
      type: "article",
      publishedTime: blog.publishedAt || blog.createdAt,
      authors: [blog.author],
    },
    twitter: {
      card: "summary_large_image",
      title: blog.metaTitle || blog.seoTitle || blog.title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function BlogPostPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  const blog = await getBlogBySlug(slug, isPreview);

  if (!blog) {
    const redirectTarget = await getBlogRedirectBySlug(slug);
    if (redirectTarget) {
      if (redirectTarget.type === "302") {
        redirect(redirectTarget.to);
      }
      permanentRedirect(redirectTarget.to);
    }
    notFound();
  }

  if (!isPreview && blog.redirectType && blog.redirectType !== "none" && blog.redirectUrl) {
    const safeTarget = sanitizeSafeUrl(blog.redirectUrl) || blog.redirectUrl;
    if (blog.redirectType === "301") {
      permanentRedirect(safeTarget);
    } else if (blog.redirectType === "302") {
      redirect(safeTarget);
    }
  }

  const allBlogs = await getAllBlogs(true);
  const relatedBlogs = allBlogs.filter((b) => b.id !== blog.id).slice(0, 3);
  const readingTime = blog.readTime || estimateReadingTime(blog.content);
  const coverImage = blog.coverImage || blog.featuredImage;
  const keywordsStr = blog.metaKeywords || blog.seoKeywords;

  let schemaContent = "";
  if (blog.schemaMarkup && blog.schemaMarkup.trim()) {
    schemaContent = blog.schemaMarkup
      .replace(/<script[^>]*>/gi, "")
      .replace(/<\/script>/gi, "")
      .trim();
  } else {
    const defaultSchema = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": `https://dusoladmission.edukyu.com/blogs/${blog.slug}`,
      },
      headline: blog.title,
      description: blog.metaDescription || blog.seoDescription || blog.excerpt || "DU SOL Guide",
      ...(coverImage ? { image: [coverImage] } : {}),
      author: {
        "@type": "Person",
        name: blog.author || "DU SOL Admissions Team",
      },
      publisher: {
        "@type": "Organization",
        name: "School of Open Learning, University of Delhi",
        logo: {
          "@type": "ImageObject",
          url: "https://edukyu.com/Resources/Images/Edukyu_Logo.jpeg",
        },
      },
      datePublished: blog.publishedAt || blog.createdAt,
      dateModified: blog.updatedAt || blog.publishedAt || blog.createdAt,
      ...(blog.category ? { articleSection: blog.category } : {}),
      ...(keywordsStr ? { keywords: keywordsStr } : {}),
    };
    schemaContent = JSON.stringify(defaultSchema);
  }

  const validFaqs = (blog.faqs || []).filter((f) => f.question.trim() && f.answer.trim());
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

  const extraYoutube = (blog.youtubeVideos || []).filter((v) => {
    const embed = toYouTubeEmbedUrl(v.url);
    return embed && !blog.content.includes(embed);
  });

  const extraUploadedVideos = (blog.uploadedVideos || []).filter(
    (v) => v.url && !blog.content.includes(v.url)
  );

  const googleEmbed = blog.googleFormUrl
    ? normalizeGoogleFormEmbedUrl(blog.googleFormUrl)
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

      {blog.status === "draft" && (
        <div className="bg-amber-400 text-slate-950 px-4 py-2 text-center text-xs font-bold tracking-wide">
          ⚠️ Admin Preview Mode — This article is currently a Draft and hidden from the public.
        </div>
      )}

      {/* Breadcrumb Header Bar */}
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
            <Link href="/blogs" className="hover:text-[#652a7c] transition-colors">
              Blogs
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-slate-800 truncate max-w-[200px] sm:max-w-md font-semibold">
              {blog.title}
            </span>
          </nav>
        </div>
      </section>

      {/* Main Content + Sticky Form */}
      <section className="py-8 sm:py-12 flex-1">
        <div className="site-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            <article className="lg:col-span-8 min-w-0 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-10 lg:p-12 border border-slate-200/80 shadow-xs space-y-6 sm:space-y-7">
              <div className="flex flex-wrap items-center gap-3">
                {blog.category && (
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[#652a7c] text-xs font-bold">
                    {blog.category}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{readingTime}</span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {blog.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 py-3 border-y border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#652a7c] to-purple-800 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {blog.author ? blog.author.charAt(0).toUpperCase() : "D"}
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block">
                      {blog.author || "Academic Desk"}
                    </span>
                    <span className="text-[11px] text-slate-400">DU SOL Editorial Team</span>
                  </div>
                </div>

                <span className="text-slate-200 hidden sm:inline">•</span>

                <div className="flex items-center gap-1.5 text-slate-600">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>
                    {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {/* Dual Layer Header Banner (if configured) */}
              {(blog.headerBgImage || blog.headerFgImage) && (
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center">
                  {blog.headerBgImage && (
                    <Image
                      src={blog.headerBgImage}
                      alt={blog.headerBgAlt || blog.title}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  )}
                  {blog.headerFgImage && (
                    <div className="relative z-10 max-w-[65%] max-h-[75%] p-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={blog.headerFgImage}
                        alt={blog.headerFgAlt || blog.title}
                        className="max-h-60 w-auto rounded-xl shadow-2xl object-contain"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Cover Image */}
              {coverImage && (
                <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm bg-slate-100/60 flex items-center justify-center w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImage}
                    alt={blog.coverImageAlt || blog.title}
                    className="w-full h-auto max-h-[560px] object-contain rounded-2xl block mx-auto"
                    loading="eager"
                  />
                </div>
              )}

              {/* Excerpt Callout Box */}
              {blog.excerpt && (
                <div className="p-5 rounded-2xl bg-purple-50/70 border-l-4 border-[#652a7c] text-slate-800 text-sm sm:text-base leading-relaxed font-medium">
                  {blog.excerpt}
                </div>
              )}

              {/* Rich Sanitized Content Body */}
              <div
                className="prose-content text-slate-800 text-sm sm:text-base leading-relaxed space-y-4 [&_iframe]:w-full [&_iframe]:aspect-video [&_iframe]:rounded-xl [&_video]:w-full [&_video]:rounded-xl"
                dangerouslySetInnerHTML={{ __html: sanitizePublicHtml(blog.content) }}
              />

              {/* Videos */}
              {(extraYoutube.length > 0 || extraUploadedVideos.length > 0) && (
                <div className="space-y-4 pt-6 border-t border-slate-100">
                  <h2 className="text-lg font-extrabold text-slate-900">Video Guides</h2>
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
                              title={video.title || `DU SOL Video ${idx + 1}`}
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
                          aria-label={video.alt || `DU SOL Video ${idx + 1}`}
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

              {/* FAQs */}
              {validFaqs.length > 0 && !blog.content.includes('data-blog-faq="true"') && (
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

              {/* Google Form / Custom Form */}
              {googleEmbed && !blog.content.includes(googleEmbed) && (
                <div className="pt-6 border-t border-slate-100 space-y-3">
                  <h2 className="text-lg font-extrabold text-slate-900">Enquiry Form</h2>
                  <iframe
                    src={googleEmbed}
                    title="Student Enquiry Form"
                    className="w-full h-[520px] rounded-2xl border border-slate-200"
                  />
                </div>
              )}

              {blog.customFormHtml?.trim() && !blog.content.includes("<form") && (
                <div
                  className="pt-6 border-t border-slate-100"
                  dangerouslySetInnerHTML={{ __html: sanitizePublicHtml(blog.customFormHtml) }}
                />
              )}

              {/* Tags */}
              {blog.tags && blog.tags.length > 0 && (
                <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-[#652a7c]" />
                    <span>Tags:</span>
                  </span>
                  {blog.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-3 py-1 rounded-full bg-slate-100 hover:bg-purple-50 hover:text-[#652a7c] text-slate-700 font-medium transition-colors"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* In-Article Counseling Banner */}
              <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-[#652a7c] via-purple-900 to-indigo-900 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md mt-10">
                <div className="space-y-1 text-center md:text-left">
                  <h3 className="font-extrabold text-lg sm:text-xl">
                    Need Guidance for Delhi University SOL?
                  </h3>
                  <p className="text-xs sm:text-sm text-purple-200 max-w-md">
                    Our academic advisors provide free step-by-step assistance for eligibility,
                    subject selection, and document verification.
                  </p>
                </div>
                <a
                  href="#sidebar-form"
                  className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold shadow-lg transition-transform hover:scale-105 shrink-0"
                >
                  Apply Online Now
                </a>
              </div>
            </article>

            {/* Right Sidebar */}
            <aside className="lg:col-span-4 w-full self-stretch">
              <div
                id="sidebar-form"
                className="lg:sticky lg:top-20 z-30 space-y-4 max-h-[calc(100vh-5.5rem)] overflow-y-auto pr-0.5"
              >
                <AdmissionForm
                  formTitle="Apply for DU SOL Admission 2026-27"
                  formSubtitle="Free 1-on-1 Academic Counseling · Session 2026-27"
                  source="blog_sidebar"
                  sourceName={`Blog: ${blog.title}`}
                />

                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Why Choose DU SOL Counseling?</span>
                  </h4>
                  <ul className="space-y-2.5 text-xs text-slate-600">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>
                        <strong>100% Free Guidance:</strong> Transparent course guidance with zero
                        charges.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>
                        <strong>UGC-DEB &amp; NAAC Accredited:</strong> Government-recognized Delhi
                        University degree.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>
                        <strong>No CUET Required:</strong> Direct online merit admission for UG
                        programs.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="bg-gradient-to-br from-purple-50 via-white to-indigo-50/40 rounded-2xl p-5 border border-purple-100 shadow-xs space-y-2.5">
                  <h4 className="text-xs font-bold text-[#652a7c] uppercase tracking-wider flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-[#652a7c]" />
                    <span>Official University Helplines</span>
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Student Service Centre assistance for registrations, fees, and study material:
                  </p>
                  <div className="pt-1.5 space-y-2 text-xs">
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

      {relatedBlogs.length > 0 && (
        <section className="py-12 bg-white border-t border-slate-200/80">
          <div className="site-container">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-xs font-bold text-[#652a7c] uppercase tracking-wider">
                  Keep Reading
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                  Related Admissions Guides
                </h3>
              </div>
              <Link
                href="/blogs"
                className="text-xs font-bold text-[#652a7c] hover:text-purple-900 inline-flex items-center gap-1 transition-colors"
              >
                <span>View All Articles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedBlogs.map((item) => (
                <Link
                  key={item.id}
                  href={`/blogs/${item.slug}`}
                  className="bg-slate-50 hover:bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-purple-300 hover:shadow-lg transition-all group flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#652a7c] mb-2 block">
                      {item.category || "Guide"}
                    </span>
                    <h4 className="text-base font-bold text-slate-900 group-hover:text-[#652a7c] transition-colors leading-snug line-clamp-2">
                      {item.title}
                    </h4>
                    {item.excerpt && (
                      <p className="mt-2 text-xs text-slate-500 line-clamp-3 leading-relaxed">
                        {item.excerpt}
                      </p>
                    )}
                  </div>
                  <div className="mt-5 pt-3.5 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-[#652a7c]">
                    <span>Read Full Guide</span>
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
