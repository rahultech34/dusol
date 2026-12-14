"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Bell, Calendar, FileText, Newspaper } from "lucide-react";
import type { HomePageNotice } from "@/lib/home-page-types";
import type { Blog } from "@/lib/types";
import { sanitizeSafeUrl } from "@/lib/sanitize";
import { STUDENT_ZONE_CANONICAL_SLUGS } from "@/lib/url-mappings";

interface NoticesSectionProps {
  notices?: HomePageNotice[];
  latestNews?: Blog[];
}

export function NoticesSection({ notices = [], latestNews = [] }: NoticesSectionProps) {
  const hasNotices = notices && notices.length > 0;
  const hasNews = latestNews && latestNews.length > 0;

  if (!hasNotices && !hasNews) return null;

  return (
    <section className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200/80">
      <div className="site-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#652a7c] mb-1.5">
              <Bell className="w-3.5 h-3.5" />
              <span>DU SOL Official Bulletin</span>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Latest News &amp; Examination Notifications
            </h2>
          </div>

          <Link
            href="/news"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#652a7c] hover:text-purple-900 transition-colors shrink-0"
          >
            <span>View All DU SOL News</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Live Published News Highlights (if available in CMS) */}
        {hasNews && (
          <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {latestNews.map((item) => (
              <Link
                key={item.id}
                href={`/news/${item.slug}`}
                className="group p-4 rounded-2xl bg-gradient-to-br from-purple-50/80 via-white to-white border border-purple-200/80 hover:border-[#652a7c] hover:shadow-md transition-all flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#652a7c] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Newspaper className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-700">
                        {item.category || "News"}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium inline-flex items-center gap-1" suppressHydrationWarning>
                        <Calendar className="w-3 h-3" />
                        {new Date(item.publishedAt || item.createdAt).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          timeZone: "Asia/Kolkata",
                        })}
                      </span>
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#652a7c] transition-colors leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                  </div>
                </div>
                <span className="shrink-0 text-purple-300 group-hover:text-[#652a7c] group-hover:translate-x-0.5 transition-all mt-2">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            ))}
          </div>
        )}

        {/* Quick Notices Grid */}
        {hasNotices && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {notices.map((notice, idx) => {
              const safeHref = sanitizeSafeUrl(notice.link || "/news") || "/news";
              const pathname = safeHref.split(/[?#]/, 1)[0].replace(/^\/+|\/+$/g, "").toLowerCase();
              const [firstSegment, ...remainingSegments] = pathname.split("/");
              const isStudentZonePath =
                firstSegment === "student-zone" ||
                (!remainingSegments.length && Boolean(STUDENT_ZONE_CANONICAL_SLUGS[firstSegment]));
              const targetHref = isStudentZonePath ? "/news" : safeHref;
              const isExternal = /^https?:\/\//i.test(targetHref);
              return (
                <Link
                  key={notice.id || idx}
                  href={targetHref}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  className="group p-4 rounded-2xl bg-white border border-slate-200 hover:border-[#652a7c]/40 hover:shadow-md transition-all flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#652a7c] flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-[#652a7c] group-hover:text-white transition-colors">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        {notice.isNew && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800">
                            NEW
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400 font-medium">
                          {notice.date ? notice.date : "DU SOL Updates"}
                        </span>
                      </div>
                      <h3 className="text-xs sm:text-sm font-semibold text-slate-900 group-hover:text-[#652a7c] transition-colors leading-snug line-clamp-2">
                        {notice.title}
                      </h3>
                    </div>
                  </div>

                  <span className="shrink-0 text-slate-300 group-hover:text-[#652a7c] group-hover:translate-x-0.5 transition-all mt-2">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
