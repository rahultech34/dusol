"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BarChart3,
  FileText,
  Newspaper,
  PlusCircle,
  FolderTree,
  GraduationCap,
  BookOpen,
  Image as ImageIcon,
  Settings,
  User,
  LogOut,
  ChevronDown,
  ExternalLink,
  ShieldCheck,
  X,
  Award,
  LifeBuoy,
  Globe,
  UserCog,
} from "lucide-react";

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-3 pt-4 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
      {children}
    </div>
  );
}

interface AdminSidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  desktopOpen?: boolean;
  setDesktopOpen?: (open: boolean) => void;
  adminEmail?: string;
  adminName?: string;
  adminRole?: string;
}

export function AdminSidebar({
  mobileOpen,
  setMobileOpen,
  desktopOpen = true,
  setDesktopOpen,
  adminEmail = "",
  adminName = "Administrator",
  adminRole = "Super Admin",
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [blogsExpanded, setBlogsExpanded] = useState(pathname.startsWith("/admin/blogs"));
  const [newsExpanded, setNewsExpanded] = useState(pathname.startsWith("/admin/news"));
  const [ugExpanded, setUgExpanded] = useState(pathname.startsWith("/admin/ug-programs"));
  const [pgExpanded, setPgExpanded] = useState(pathname.startsWith("/admin/pg-programs"));
  const [mbaExpanded, setMbaExpanded] = useState(pathname.startsWith("/admin/mba-specializations"));
  const [studentZoneExpanded, setStudentZoneExpanded] = useState(
    pathname.startsWith("/admin/student-zone")
  );
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (e) {
      console.error(e);
      setIsLoggingOut(false);
    }
  };

  const isActive = (path: string, exact = true) => {
    return exact ? pathname === path : pathname.startsWith(path);
  };

  const navLinkClass = (active: boolean) =>
    `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
      active
        ? "bg-[#652a7c] text-white shadow-md shadow-[#652a7c]/20"
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
    }`;

  const subNavLinkClass = (active: boolean) =>
    `flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
      active
        ? "bg-[#652a7c]/10 text-[#652a7c] font-bold"
        : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 select-none">
      {/* Brand Header */}
      <div className="h-16 px-4 border-b border-slate-100 flex items-center justify-between shrink-0">
        <Link
          href="/admin/dashboard"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#652a7c] to-purple-600 flex items-center justify-center text-white shadow-sm">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-black text-slate-900 tracking-tight leading-none">
              DU SOL <span className="text-[#652a7c]">CMS</span>
            </div>
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-0.5">
              Edukyu Admin Portal
            </div>
          </div>
        </Link>

        {/* Close Sidebar (Mobile + Desktop) */}
        <div className="flex items-center gap-1">
          {setDesktopOpen && (
            <button
              type="button"
              onClick={() => setDesktopOpen(false)}
              title="Collapse Sidebar"
              className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            title="Close Menu"
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
        <SectionHeading>Overview</SectionHeading>

        <Link
          href="/admin/dashboard"
          onClick={() => setMobileOpen(false)}
          className={navLinkClass(isActive("/admin/dashboard"))}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span>Dashboard</span>
        </Link>

        <Link
          href="/admin/analytics"
          onClick={() => setMobileOpen(false)}
          className={navLinkClass(isActive("/admin/analytics", false))}
        >
          <BarChart3 className="w-4 h-4 shrink-0" />
          <span className="flex-1">Analytics</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
              isActive("/admin/analytics", false)
                ? "bg-white/20 text-white"
                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
            }`}
          >
            Live
          </span>
        </Link>

        <SectionHeading>Academic Programs</SectionHeading>

        {/* Bachelor Programs */}
        <div>
          <button
            type="button"
            onClick={() => setUgExpanded(!ugExpanded)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              pathname.startsWith("/admin/ug-programs")
                ? "bg-[#652a7c] text-white shadow-md shadow-[#652a7c]/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <div className="flex items-center gap-3">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>Bachelor (UG)</span>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                ugExpanded ? "rotate-180" : ""
              }`}
            />
          </button>

          {ugExpanded && (
            <div className="mt-1 ml-3.5 pl-3 border-l border-slate-200 space-y-0.5">
              <Link
                href="/admin/ug-programs"
                onClick={() => setMobileOpen(false)}
                className={subNavLinkClass(isActive("/admin/ug-programs"))}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>All UG Programs</span>
              </Link>
              <Link
                href="/admin/ug-programs/new"
                onClick={() => setMobileOpen(false)}
                className={subNavLinkClass(isActive("/admin/ug-programs/new"))}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Add UG Program</span>
              </Link>
              <Link
                href="/ug-programs"
                target="_blank"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="w-3 h-3" />
                <span>View UG Portal</span>
              </Link>
            </div>
          )}
        </div>

        {/* Master Programs */}
        <div>
          <button
            type="button"
            onClick={() => setPgExpanded(!pgExpanded)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              pathname.startsWith("/admin/pg-programs")
                ? "bg-[#652a7c] text-white shadow-md shadow-[#652a7c]/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <div className="flex items-center gap-3">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Master (PG)</span>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                pgExpanded ? "rotate-180" : ""
              }`}
            />
          </button>

          {pgExpanded && (
            <div className="mt-1 ml-3.5 pl-3 border-l border-slate-200 space-y-0.5">
              <Link
                href="/admin/pg-programs"
                onClick={() => setMobileOpen(false)}
                className={subNavLinkClass(isActive("/admin/pg-programs"))}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>All PG Programs</span>
              </Link>
              <Link
                href="/admin/pg-programs/new"
                onClick={() => setMobileOpen(false)}
                className={subNavLinkClass(isActive("/admin/pg-programs/new"))}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Add PG Program</span>
              </Link>
              <Link
                href="/pg-programs"
                target="_blank"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="w-3 h-3" />
                <span>View PG Portal</span>
              </Link>
            </div>
          )}
        </div>

        {/* MBA Specializations */}
        <div>
          <button
            type="button"
            onClick={() => setMbaExpanded(!mbaExpanded)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              pathname.startsWith("/admin/mba-specializations")
                ? "bg-[#652a7c] text-white shadow-md shadow-[#652a7c]/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <div className="flex items-center gap-3">
              <Award className="w-4 h-4 shrink-0" />
              <span>MBA Specializations</span>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                mbaExpanded ? "rotate-180" : ""
              }`}
            />
          </button>

          {mbaExpanded && (
            <div className="mt-1 ml-3.5 pl-3 border-l border-slate-200 space-y-0.5">
              <Link
                href="/admin/mba-specializations"
                onClick={() => setMobileOpen(false)}
                className={subNavLinkClass(isActive("/admin/mba-specializations"))}
              >
                <Award className="w-3.5 h-3.5" />
                <span>All Specializations</span>
              </Link>
              <Link
                href="/admin/mba-specializations/new"
                onClick={() => setMobileOpen(false)}
                className={subNavLinkClass(isActive("/admin/mba-specializations/new"))}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Add Specialization</span>
              </Link>
              <Link
                href="/mba"
                target="_blank"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="w-3 h-3" />
                <span>View MBA Portal</span>
              </Link>
            </div>
          )}
        </div>

        {/* Student Zone */}
        <div>
          <button
            type="button"
            onClick={() => setStudentZoneExpanded(!studentZoneExpanded)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              pathname.startsWith("/admin/student-zone")
                ? "bg-[#652a7c] text-white shadow-md shadow-[#652a7c]/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <div className="flex items-center gap-3">
              <LifeBuoy className="w-4 h-4 shrink-0" />
              <span>Student Zone</span>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                studentZoneExpanded ? "rotate-180" : ""
              }`}
            />
          </button>

          {studentZoneExpanded && (
            <div className="mt-1 ml-3.5 pl-3 border-l border-slate-200 space-y-0.5">
              <Link
                href="/admin/student-zone"
                onClick={() => setMobileOpen(false)}
                className={subNavLinkClass(isActive("/admin/student-zone"))}
              >
                <LifeBuoy className="w-3.5 h-3.5" />
                <span>All Resources</span>
              </Link>
              <Link
                href="/admin/student-zone/new"
                onClick={() => setMobileOpen(false)}
                className={subNavLinkClass(isActive("/admin/student-zone/new"))}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Add Resource</span>
              </Link>
              <Link
                href="/student-zone"
                target="_blank"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="w-3 h-3" />
                <span>View Student Zone</span>
              </Link>
            </div>
          )}
        </div>

        <SectionHeading>Content & Media</SectionHeading>

        <Link
          href="/admin/home-page"
          onClick={() => setMobileOpen(false)}
          className={navLinkClass(isActive("/admin/home-page", false))}
        >
          <Globe className="w-4 h-4 shrink-0" />
          <span>Home Page Editor</span>
        </Link>

        {/* Blogs */}
        <div>
          <button
            type="button"
            onClick={() => setBlogsExpanded(!blogsExpanded)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              pathname.startsWith("/admin/blogs")
                ? "bg-[#652a7c] text-white shadow-md shadow-[#652a7c]/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <div className="flex items-center gap-3">
              <FileText className="w-4 h-4 shrink-0" />
              <span>Blogs & Articles</span>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                blogsExpanded ? "rotate-180" : ""
              }`}
            />
          </button>

          {blogsExpanded && (
            <div className="mt-1 ml-3.5 pl-3 border-l border-slate-200 space-y-0.5">
              <Link
                href="/admin/blogs"
                onClick={() => setMobileOpen(false)}
                className={subNavLinkClass(isActive("/admin/blogs"))}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>All Articles</span>
              </Link>
              <Link
                href="/admin/blogs/new"
                onClick={() => setMobileOpen(false)}
                className={subNavLinkClass(isActive("/admin/blogs/new"))}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Write Article</span>
              </Link>
              <Link
                href="/admin/blogs/categories"
                onClick={() => setMobileOpen(false)}
                className={subNavLinkClass(isActive("/admin/blogs/categories"))}
              >
                <FolderTree className="w-3.5 h-3.5" />
                <span>Categories</span>
              </Link>
              <Link
                href="/blogs"
                target="_blank"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="w-3 h-3" />
                <span>View Blogs Live</span>
              </Link>
            </div>
          )}
        </div>

        {/* News */}
        <div>
          <button
            type="button"
            onClick={() => setNewsExpanded(!newsExpanded)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              pathname.startsWith("/admin/news")
                ? "bg-[#652a7c] text-white shadow-md shadow-[#652a7c]/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <div className="flex items-center gap-3">
              <Newspaper className="w-4 h-4 shrink-0" />
              <span>News & Notices</span>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                newsExpanded ? "rotate-180" : ""
              }`}
            />
          </button>

          {newsExpanded && (
            <div className="mt-1 ml-3.5 pl-3 border-l border-slate-200 space-y-0.5">
              <Link
                href="/admin/news"
                onClick={() => setMobileOpen(false)}
                className={subNavLinkClass(isActive("/admin/news"))}
              >
                <Newspaper className="w-3.5 h-3.5" />
                <span>All News</span>
              </Link>
              <Link
                href="/admin/news/new"
                onClick={() => setMobileOpen(false)}
                className={subNavLinkClass(isActive("/admin/news/new"))}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Publish News</span>
              </Link>
              <Link
                href="/news"
                target="_blank"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="w-3 h-3" />
                <span>View News Live</span>
              </Link>
            </div>
          )}
        </div>

        <Link
          href="/admin/media"
          onClick={() => setMobileOpen(false)}
          className={navLinkClass(isActive("/admin/media", false))}
        >
          <ImageIcon className="w-4 h-4 shrink-0" />
          <span>Media Library</span>
        </Link>

        <SectionHeading>Administration</SectionHeading>

        <Link
          href="/admin/users"
          onClick={() => setMobileOpen(false)}
          className={navLinkClass(isActive("/admin/users", false))}
        >
          <UserCog className="w-4 h-4 shrink-0" />
          <span>User & Team Access</span>
        </Link>

        <Link
          href="/admin/settings"
          onClick={() => setMobileOpen(false)}
          className={navLinkClass(isActive("/admin/settings", false))}
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span>Site Settings</span>
        </Link>

        <Link
          href="/admin/profile"
          onClick={() => setMobileOpen(false)}
          className={navLinkClass(isActive("/admin/profile", false))}
        >
          <User className="w-4 h-4 shrink-0" />
          <span>Profile & Password</span>
        </Link>
      </nav>

      {/* Bottom User Card & Actions */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/70 shrink-0 space-y-2">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="w-8 h-8 rounded-lg bg-[#652a7c] text-white flex items-center justify-center font-bold text-xs shrink-0">
            {adminName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-800 truncate">{adminName}</p>
            <p className="text-[10px] text-slate-500 truncate">
              {adminEmail || adminRole}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-[11px] font-semibold transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-rose-200 bg-rose-50/60 text-rose-600 hover:bg-rose-100 text-[11px] font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-3 h-3" />
            <span>{isLoggingOut ? "..." : "Sign Out"}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      {desktopOpen && (
        <aside className="hidden md:block w-64 shrink-0 sticky top-0 h-screen z-20">
          {sidebarContent}
        </aside>
      )}

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
