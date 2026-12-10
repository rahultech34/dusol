import React from "react";
import Link from "next/link";
import {
  FileText,
  Newspaper,
  GraduationCap,
  BookOpen,
  PlusCircle,
  Clock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Database,
  Award,
  BarChart3,
  Image as ImageIcon,
  Globe,
  UserCog,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { AdminLayoutWrapper } from "@/components/admin/AdminLayoutWrapper";
import { getCurrentAdmin } from "@/lib/auth";
import {
  getDashboardStats,
  getDatabaseStatus,
  getAllBlogs,
  getAllNews,
} from "@/lib/firestore-cms";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const [stats, allBlogs, allNews] = await Promise.all([
    getDashboardStats(),
    getAllBlogs(),
    getAllNews(),
  ]);
  const recentBlogs = allBlogs.slice(0, 5);
  const recentNews = allNews.slice(0, 5);
  const dbStatus = getDatabaseStatus();

  const totalAcademicPrograms =
    stats.totalUGPrograms + stats.totalPGPrograms + stats.totalMBASpecializations;
  const publishedAcademicPrograms =
    stats.publishedUGPrograms + stats.publishedPGPrograms + stats.publishedMBASpecializations;

  const primaryKpis = [
    {
      title: "Academic Programs",
      value: totalAcademicPrograms,
      subtitle: `${publishedAcademicPrograms} Published (${stats.totalUGPrograms} UG · ${stats.totalPGPrograms} PG · ${stats.totalMBASpecializations} MBA)`,
      icon: GraduationCap,
      textColor: "text-[#652a7c]",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200/80",
      href: "/admin/ug-programs",
    },
    {
      title: "Blogs & Articles",
      value: stats.totalBlogs,
      subtitle: `${stats.publishedBlogs} Published · ${stats.draftBlogs} Drafts`,
      icon: FileText,
      textColor: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200/80",
      href: "/admin/blogs",
    },
    {
      title: "News & Notices",
      value: stats.totalNews,
      subtitle: `${stats.publishedNews} Live · ${stats.draftNews} Drafts`,
      icon: Newspaper,
      textColor: "text-rose-600",
      bgColor: "bg-rose-50",
      borderColor: "border-rose-200/80",
      href: "/admin/news",
    },
    {
      title: "Media Library",
      value: stats.totalMedia,
      subtitle: "Images, Videos & PDFs Stored",
      icon: ImageIcon,
      textColor: "text-amber-600",
      bgColor: "bg-amber-50",
      borderColor: "border-amber-200/80",
      href: "/admin/media",
    },
  ];

  const quickActions = [
    {
      label: "Live Analytics",
      desc: "Traffic, funnel & enquiries",
      href: "/admin/analytics",
      icon: BarChart3,
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      label: "Write Article",
      desc: "Multi-section blog builder",
      href: "/admin/blogs/new",
      icon: FileText,
      color: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      label: "Publish News",
      desc: "SOL admission & exam updates",
      href: "/admin/news/new",
      icon: Newspaper,
      color: "bg-rose-50 text-rose-700 border-rose-200",
    },
    {
      label: "New UG Program",
      desc: "Bachelor course catalog",
      href: "/admin/ug-programs/new",
      icon: GraduationCap,
      color: "bg-purple-50 text-[#652a7c] border-purple-200",
    },
    {
      label: "New PG Program",
      desc: "Master degree catalog",
      href: "/admin/pg-programs/new",
      icon: BookOpen,
      color: "bg-teal-50 text-teal-700 border-teal-200",
    },
    {
      label: "New MBA Spec",
      desc: "MBA specialization detail",
      href: "/admin/mba-specializations/new",
      icon: Award,
      color: "bg-amber-50 text-amber-700 border-amber-200",
    },
    {
      label: "Home Page Editor",
      desc: "Hero, notices & sections",
      href: "/admin/home-page",
      icon: Globe,
      color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    },
    {
      label: "Team & Access",
      desc: "Manage admin accounts",
      href: "/admin/users",
      icon: UserCog,
      color: "bg-slate-100 text-slate-700 border-slate-200",
    },
  ];

  return (
    <AdminLayoutWrapper
      title="Dashboard Overview"
      subtitle={`Welcome back, ${admin.name} · DU SOL Content & Academic Control Center`}
      adminEmail={admin.email}
      adminName={admin.name}
      adminRole={admin.role}
    >
      <div className="space-y-6">
        {/* Welcome Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#652a7c] via-[#4a1c5c] to-[#2e103b] text-white p-6 sm:p-8 shadow-lg">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold uppercase tracking-wider text-purple-100 mb-3">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                DU SOL Admission Portal CMS
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Good Day, {admin.name}
              </h2>
              <p className="text-xs sm:text-sm text-purple-100/85 mt-1 max-w-2xl">
                Manage Delhi University School of Open Learning programs (UG, PG, MBA), Student
                Zone resources, SEO blogs, official news notices, and media assets from one unified
                console.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/admin/blogs/new"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#652a7c] hover:bg-purple-50 text-xs font-bold shadow-sm transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                Write Blog
              </Link>
              <Link
                href="/admin/news/new"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 text-slate-900 hover:bg-amber-300 text-xs font-bold shadow-sm transition-colors"
              >
                <Newspaper className="w-4 h-4" />
                Publish News
              </Link>
              <Link
                href="/admin/analytics"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors"
              >
                <BarChart3 className="w-4 h-4" />
                Analytics
              </Link>
            </div>
          </div>
          <div className="absolute -right-12 -bottom-12 w-56 h-56 rounded-full bg-purple-400/10 blur-2xl pointer-events-none" />
        </div>

        {/* Primary KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {primaryKpis.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className={`group bg-white rounded-2xl border ${card.borderColor} p-5 shadow-xs hover:shadow-md transition-all`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {card.title}
                    </p>
                    <p className="text-3xl font-black text-slate-900 mt-1.5">{card.value}</p>
                  </div>
                  <div
                    className={`w-11 h-11 rounded-xl ${card.bgColor} ${card.textColor} flex items-center justify-center group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-medium text-slate-500">
                  <span className="truncate pr-2">{card.subtitle}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Quick Actions Hub */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Quick Actions Hub</h3>
              <p className="text-xs text-slate-500">
                One-click access to DU SOL programs, news, blogs, analytics, and team access
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {quickActions.map((act) => {
              const Icon = act.icon;
              return (
                <Link
                  key={act.label}
                  href={act.href}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-[#652a7c]/40 hover:bg-slate-50/70 transition-all flex items-start gap-3 group"
                >
                  <div
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${act.color}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 group-hover:text-[#652a7c] truncate">
                      {act.label}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">{act.desc}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Content & Activity Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Blogs */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Recent Blogs</h3>
              </div>
              <Link
                href="/admin/blogs"
                className="text-xs font-bold text-[#652a7c] hover:underline"
              >
                Manage All
              </Link>
            </div>
            <div className="divide-y divide-slate-100 flex-1">
              {recentBlogs.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No blog articles yet. Create your first article!
                </div>
              ) : (
                recentBlogs.map((blog) => (
                  <Link
                    key={blog.id}
                    href={`/admin/blogs/${blog.id}/edit`}
                    className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">{blog.title}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                        <span>{blog.category}</span>
                        <span>·</span>
                        <Clock className="w-3 h-3" />
                        <span>{new Date(blog.updatedAt).toLocaleDateString()}</span>
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        blog.status === "published"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {blog.status === "published" ? "Live" : "Draft"}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Recent News Updates */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Newspaper className="w-4 h-4 text-rose-600" />
                <h3 className="text-sm font-bold text-slate-900">Latest News & Notices</h3>
              </div>
              <Link
                href="/admin/news"
                className="text-xs font-bold text-[#652a7c] hover:underline"
              >
                Manage All
              </Link>
            </div>
            <div className="divide-y divide-slate-100 flex-1">
              {recentNews.length === 0 ? (
                <div className="p-6 text-center space-y-2">
                  <p className="text-xs text-slate-400">No news articles published yet.</p>
                  <Link
                    href="/admin/news/new"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#652a7c] hover:underline"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    Publish First DU SOL Notice
                  </Link>
                </div>
              ) : (
                recentNews.map((item) => (
                  <Link
                    key={item.id}
                    href={`/admin/news/${item.id}/edit`}
                    className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">{item.title}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                        <span>{item.category}</span>
                        <span>·</span>
                        <Clock className="w-3 h-3" />
                        <span>{new Date(item.updatedAt).toLocaleDateString()}</span>
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        item.status === "published"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {item.status === "published" ? "Live" : "Draft"}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Cloud Infrastructure & Portal Sync */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#652a7c]" />
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                    Database & Portal Sync
                  </h3>
                </div>
                {dbStatus.connected ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" />
                    Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                    <AlertCircle className="w-3 h-3" />
                    Local Mode
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Project:{" "}
                <span className="font-mono font-bold text-slate-700">
                  {dbStatus.projectId || "dusol-local"}
                </span>{" "}
                · Provider:{" "}
                <span className="font-semibold text-slate-700">{dbStatus.provider}</span>
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  { label: "Home", href: "/" },
                  { label: "UG", href: "/ug-programs" },
                  { label: "PG", href: "/pg-programs" },
                  { label: "MBA", href: "/mba" },
                  { label: "Blogs", href: "/blogs" },
                  { label: "News", href: "/news" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-purple-50 text-[11px] font-semibold text-slate-700 hover:text-[#652a7c] transition-colors"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayoutWrapper>
  );
}
