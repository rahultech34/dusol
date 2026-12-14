import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getAllBlogs } from "@/lib/firestore-cms";
import { HeroBackground } from "@/components/public/HeroBackground";
import { ArrowRight, BookOpen, Clock, Newspaper } from "lucide-react";
import { estimateReadingTime } from "@/lib/blog-constants";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DU SOL Blogs & Admission Guides 2026 | School of Open Learning",
  description:
    "Stay updated with the latest DU SOL admission dates, syllabus, exam guidelines, fee structures, and student career resources.",
};

export const dynamic = "force-dynamic";

export default async function PublicBlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const activeCategory = category ? decodeURIComponent(category) : "All";

  const blogs = await getAllBlogs(true);
  const categories = ["All", ...Array.from(new Set(blogs.map((b) => b.category).filter(Boolean)))];
  const visibleBlogs =
    activeCategory === "All"
      ? blogs
      : blogs.filter((b) => b.category?.toLowerCase() === activeCategory.toLowerCase());

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col">
      {/* Hero Header */}
      <section className="relative overflow-hidden bg-slate-950 text-white py-14 sm:py-20">
        <HeroBackground />
        <div className="site-container text-center relative z-10">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            DU SOL Student Blogs &amp; Guides
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-100 max-w-2xl mx-auto">
            Comprehensive guides on University of Delhi School of Open Learning admissions, syllabus
            revisions, exam preparation, and career roadmaps.
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              href="/news"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-amber-300 transition-colors"
            >
              <Newspaper className="w-3.5 h-3.5" />
              <span>Looking for Latest Dates &amp; Notifications? Visit DU SOL News →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Category Filter Strip */}
      {categories.length > 2 && (
        <section className="bg-white border-b border-slate-200/80 py-3.5">
          <div className="site-container flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = cat.toLowerCase() === activeCategory.toLowerCase();
              return (
                <Link
                  key={cat}
                  href={cat === "All" ? "/blogs" : `/blogs?category=${encodeURIComponent(cat)}`}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#652a7c] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-purple-50 hover:text-[#652a7c]"
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Blog Cards Grid */}
      <section className="py-12 sm:py-16 flex-1">
        <div className="site-container">
          {visibleBlogs.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8 max-w-md mx-auto">
              <BookOpen className="w-12 h-12 text-[#652a7c] mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-900">Articles Coming Soon</h3>
              <p className="text-xs text-slate-500 mt-1">
                Our academic team is currently preparing new admissions guides for the 2026-27
                session.
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#652a7c] text-white text-xs font-bold"
              >
                Return to Home
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {visibleBlogs.map((blog) => {
                const imgUrl = blog.coverImage || blog.featuredImage;
                return (
                  <article
                    key={blog.id}
                    className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl hover:border-purple-300 transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      {imgUrl ? (
                        <Link
                          href={`/blogs/${blog.slug}`}
                          className="relative block aspect-[28/13] w-full overflow-hidden bg-slate-100"
                        >
                          <Image
                            src={imgUrl}
                            alt={blog.coverImageAlt || blog.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            unoptimized
                            className="object-contain group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        </Link>
                      ) : (
                        <div className="relative aspect-[28/13] w-full overflow-hidden bg-gradient-to-tr from-[#652a7c] via-purple-900 to-indigo-950 flex flex-col justify-between p-5 text-white">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-amber-300 border border-white/20">
                              {blog.category || "DU SOL Guide"}
                            </span>
                            <BookOpen className="w-5 h-5 text-purple-300 opacity-80" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-purple-100 line-clamp-2">
                              {blog.title}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="p-6">
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[#652a7c] font-bold text-[11px]">
                            {blog.category || "Admissions"}
                          </span>
                          <span className="flex items-center gap-1 text-[11px]">
                            <Clock className="w-3 h-3" />
                            <span>{blog.readTime || estimateReadingTime(blog.content)}</span>
                          </span>
                        </div>

                        <h2 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#652a7c] transition-colors leading-snug">
                          <Link href={`/blogs/${blog.slug}`}>{blog.title}</Link>
                        </h2>

                        {blog.excerpt && (
                          <p className="mt-2.5 text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                            {blog.excerpt}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-2 flex items-center justify-between border-t border-slate-100 mt-2">
                      <span className="text-[11px] font-medium text-slate-500">
                        {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <Link
                        href={`/blogs/${blog.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#652a7c] group-hover:translate-x-1 transition-transform"
                      >
                        <span>Read Guide</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
