import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getAllNews } from "@/lib/firestore-cms";
import { HeroBackground } from "@/components/public/HeroBackground";
import { ArrowRight, Bell, Clock, Newspaper, BookOpen } from "lucide-react";
import { estimateReadingTime } from "@/lib/blog-constants";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DU SOL News & Notifications 2026 | Exam Dates & Admission Alerts",
  description:
    "Latest DU SOL official news, admission deadlines, examination schedules, date sheets, PCP classes, and result announcements for University of Delhi SOL.",
};

export const dynamic = "force-dynamic";

export default async function PublicNewsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const activeCategory = category ? decodeURIComponent(category) : "All";

  const newsList = await getAllNews(true);
  const categories = [
    "All",
    ...Array.from(new Set(newsList.map((n) => n.category).filter(Boolean))),
  ];
  const visibleNews =
    activeCategory === "All"
      ? newsList
      : newsList.filter((n) => n.category?.toLowerCase() === activeCategory.toLowerCase());

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col">
      {/* Hero Header */}
      <section className="relative overflow-hidden bg-slate-950 text-white py-14 sm:py-20">
        <HeroBackground />
        <div className="site-container text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-amber-300 mb-4">
            <Bell className="w-3.5 h-3.5" />
            DU SOL Official Bulletin &amp; Notices
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            DU SOL Latest News &amp; Updates
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-100 max-w-2xl mx-auto">
            Stay informed with real-time updates on University of Delhi School of Open Learning
            admissions, exam date sheets, results, and PCP schedules.
          </p>
        </div>
      </section>

      {/* Category Filter Bar */}
      {categories.length > 2 && (
        <section className="bg-white border-b border-slate-200/80 py-3.5">
          <div className="site-container flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = cat.toLowerCase() === activeCategory.toLowerCase();
              return (
                <Link
                  key={cat}
                  href={cat === "All" ? "/news" : `/news?category=${encodeURIComponent(cat)}`}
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

      {/* News Grid */}
      <section className="py-12 sm:py-16 flex-1">
        <div className="site-container">
          {visibleNews.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8 max-w-md mx-auto space-y-3">
              <Newspaper className="w-12 h-12 text-[#652a7c] mx-auto" />
              <h3 className="text-lg font-bold text-slate-900">No News Announcements Yet</h3>
              <p className="text-xs text-slate-500">
                Check back soon for new admission notices and examination circulars, or explore our
                admission guides.
              </p>
              <div className="pt-2 flex justify-center gap-2">
                <Link
                  href="/student-zone"
                  className="px-4 py-2 rounded-xl bg-[#652a7c] text-white text-xs font-bold"
                >
                  Student Zone
                </Link>
                <Link
                  href="/blogs"
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Read Blogs
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {visibleNews.map((item) => {
                const imgUrl = item.coverImage || item.featuredImage;
                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl hover:border-purple-300 transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      {imgUrl ? (
                        <Link
                          href={`/news/${item.slug}`}
                          className="relative block aspect-[28/13] w-full overflow-hidden bg-slate-100"
                        >
                          <Image
                            src={imgUrl}
                            alt={item.coverImageAlt || item.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            unoptimized
                            className="object-contain group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        </Link>
                      ) : (
                        <div className="relative aspect-[28/13] w-full overflow-hidden bg-gradient-to-tr from-[#652a7c] via-purple-900 to-slate-950 flex flex-col justify-between p-5 text-white">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/10 text-amber-300 border border-white/20">
                              {item.category || "Notice"}
                            </span>
                            <Newspaper className="w-5 h-5 text-purple-200 opacity-80" />
                          </div>
                          <p className="text-xs font-semibold text-purple-100 line-clamp-2">
                            {item.title}
                          </p>
                        </div>
                      )}

                      <div className="p-6">
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold text-[11px]">
                            {item.category || "News Update"}
                          </span>
                          <span className="flex items-center gap-1 text-[11px]">
                            <Clock className="w-3 h-3" />
                            <span>{item.readTime || estimateReadingTime(item.content)}</span>
                          </span>
                        </div>

                        <h2 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#652a7c] transition-colors leading-snug">
                          <Link href={`/news/${item.slug}`}>{item.title}</Link>
                        </h2>

                        {item.excerpt && (
                          <p className="mt-2.5 text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                            {item.excerpt}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-2 flex items-center justify-between border-t border-slate-100 mt-2">
                      <span className="text-[11px] font-medium text-slate-500">
                        {new Date(item.publishedAt || item.createdAt).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <Link
                        href={`/news/${item.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#652a7c] group-hover:translate-x-1 transition-transform"
                      >
                        <span>Read Notification</span>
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
