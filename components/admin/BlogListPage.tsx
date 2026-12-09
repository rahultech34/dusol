"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  PlusCircle,
  Search,
  Eye,
  EyeOff,
  Edit2,
  Trash2,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  FileText,
  ChevronDown,
  Check,
  X,
  ExternalLink,
  Newspaper,
} from "lucide-react";
import { AdminLayoutWrapper } from "@/components/admin/AdminLayoutWrapper";
import { BlogPreviewModal } from "@/components/admin/BlogPreviewModal";
import { ImportExportButtons } from "@/components/admin/import-export/ImportExportButtons";
import type { Blog } from "@/lib/types";
import { BLOG_CATEGORIES, NEWS_CATEGORIES, estimateReadingTime } from "@/lib/blog-constants";

type TimeRangeValue =
  | "overall"
  | "weekly"
  | "monthly"
  | "3-monthly"
  | "6-monthly"
  | "1-year"
  | "custom";

type SortValue = "overall" | "latest" | "oldest" | "recently-updated" | "manual";

interface DropdownOption {
  value: string;
  label: string;
  count?: number;
}

interface FilterDropdownProps {
  title: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  widthClass: string;
  align?: "left" | "right";
}

function FilterDropdown({
  title,
  value,
  options,
  onChange,
  widthClass,
  align = "left",
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  return (
    <div ref={containerRef} className={`w-full ${widthClass} relative`}>
      <button
        type="button"
        title={title}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#652a7c]/20 focus:border-[#652a7c] text-xs font-semibold bg-white flex items-center justify-between text-left text-slate-900 cursor-pointer"
      >
        <span className="truncate">{selectedOption?.label}</span>
        <span className="flex items-center shrink-0 ml-2 gap-1.5">
          {typeof selectedOption?.count === "number" && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
              {selectedOption.count}
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute z-30 mt-1.5 min-w-full w-max max-w-64 bg-white border border-slate-200 rounded-xl shadow-lg py-1 max-h-64 overflow-auto ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-3 cursor-pointer ${
                  selected
                    ? "bg-purple-50 text-[#652a7c] font-bold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                <span className="flex items-center gap-1.5 shrink-0">
                  {typeof opt.count === "number" && (
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[11px] font-medium ${
                        selected
                          ? "bg-purple-100 text-[#652a7c]"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {opt.count}
                    </span>
                  )}
                  {selected && <Check className="w-3.5 h-3.5 text-[#652a7c]" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface BlogListPageProps {
  mode?: "blog" | "news";
}

export function BlogListPage({ mode = "blog" }: BlogListPageProps) {
  const isNews = mode === "news";
  const apiBase = isNews ? "/api/admin/news" : "/api/admin/blogs";
  const adminBasePath = isNews ? "/admin/news" : "/admin/blogs";
  const publicBasePath = isNews ? "/news" : "/blogs";
  const defaultCategories = isNews ? NEWS_CATEGORIES : BLOG_CATEGORIES;

  const [items, setItems] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [timeRange, setTimeRange] = useState<TimeRangeValue>("overall");
  const [customFromDate, setCustomFromDate] = useState("");
  const [customToDate, setCustomToDate] = useState("");
  const [sortBy, setSortBy] = useState<SortValue>("overall");

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewItem, setPreviewItem] = useState<Blog | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Blog | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [nowTs] = useState(() => Date.now());

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(apiBase);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load items.");
        return;
      }
      setItems((isNews ? data.news : data.blogs) || []);
    } catch {
      setError("Network error while loading list.");
    } finally {
      setLoading(false);
    }
  }, [apiBase, isNews]);

  useEffect(() => {
    let active = true;
    fetch(apiBase)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (ok) {
          setItems((isNews ? data.news : data.blogs) || []);
        } else {
          setError(data?.error || "Failed to load items.");
        }
      })
      .catch(() => {
        if (active) setError("Network error while loading list.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [apiBase, isNews]);

  const categories = useMemo(() => {
    const existing = items.map((b) => b.category).filter(Boolean);
    return Array.from(new Set([...defaultCategories, ...existing]));
  }, [items, defaultCategories]);

  const filteredItems = useMemo(() => {
    const daysToMs = (d: number) => d * 24 * 60 * 60 * 1000;

    let list = items.filter((item) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          item.title.toLowerCase().includes(q) ||
          item.slug.toLowerCase().includes(q) ||
          (item.category || "").toLowerCase().includes(q) ||
          (item.author || "").toLowerCase().includes(q);
        if (!match) return false;
      }

      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;

      if (statusFilter === "published" && item.status !== "published") return false;
      if (statusFilter === "draft" && item.status === "published") return false;

      const createdTs = new Date(item.createdAt).getTime();
      if (timeRange === "weekly" && nowTs - createdTs > daysToMs(7)) return false;
      if (timeRange === "monthly" && nowTs - createdTs > daysToMs(30)) return false;
      if (timeRange === "3-monthly" && nowTs - createdTs > daysToMs(90)) return false;
      if (timeRange === "6-monthly" && nowTs - createdTs > daysToMs(180)) return false;
      if (timeRange === "1-year" && nowTs - createdTs > daysToMs(365)) return false;
      if (timeRange === "custom") {
        if (customFromDate && createdTs < new Date(customFromDate).getTime()) return false;
        if (
          customToDate &&
          createdTs > new Date(customToDate + "T23:59:59").getTime()
        ) {
          return false;
        }
      }

      return true;
    });

    if (sortBy === "latest") {
      list = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } else if (sortBy === "oldest") {
      list = [...list].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    } else if (sortBy === "recently-updated") {
      list = [...list].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    } else if (sortBy === "manual") {
      list = [...list].sort(
        (a, b) => (a.displayOrder ?? 999999) - (b.displayOrder ?? 999999)
      );
    }

    return list;
  }, [items, search, categoryFilter, statusFilter, timeRange, customFromDate, customToDate, sortBy, nowTs]);

  const stats = useMemo(() => {
    const published = items.filter((i) => i.status === "published").length;
    const drafts = items.length - published;
    const withMedia = items.filter(
      (i) => Boolean(i.coverImage || i.featuredImage)
    ).length;
    const dayMs = 24 * 60 * 60 * 1000;
    const countDays = (days: number) =>
      items.filter((i) => nowTs - new Date(i.createdAt).getTime() <= days * dayMs).length;

    return {
      total: items.length,
      published,
      drafts,
      withMedia,
      weekly: countDays(7),
      monthly: countDays(30),
      threeMonthly: countDays(90),
      sixMonthly: countDays(180),
      oneYear: countDays(365),
    };
  }, [items, nowTs]);

  const handleTogglePublish = async (item: Blog) => {
    const isCurrentlyPublished = item.status === "published";
    const nextStatus = isCurrentlyPublished ? "draft" : "published";
    try {
      const res = await fetch(`${apiBase}/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...item,
          status: nextStatus,
        }),
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((x) =>
            x.id === item.id
              ? {
                  ...x,
                  status: nextStatus,
                }
              : x
          )
        );
        setSuccessMsg(
          `"${item.title}" ${nextStatus === "published" ? "published live" : "moved to drafts"}.`
        );
      }
    } catch {}
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`${apiBase}/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
        setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
        setSuccessMsg(`Deleted "${deleteTarget.title}".`);
        setDeleteTarget(null);
      } else {
        setError("Failed to delete item.");
      }
    } catch {
      setError("Network error during delete.");
    } finally {
      setDeleting(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredItems.map((i) => i.id));
    }
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setStatusFilter("all");
    setTimeRange("overall");
    setCustomFromDate("");
    setCustomToDate("");
    setSortBy("overall");
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    categoryFilter !== "all" ||
    statusFilter !== "all" ||
    timeRange !== "overall" ||
    sortBy !== "overall";

  return (
    <AdminLayoutWrapper
      title={isNews ? "News & Notifications" : "Blogs & Articles"}
      subtitle={
        isNews
          ? "Publish DU SOL admission alerts, exam schedules, and official announcements"
          : "Manage DU SOL editorial guides, SEO metadata, videos, FAQs, and articles"
      }
    >
      <div className="space-y-6">
        {/* Top Action Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {!isNews ? (
            <ImportExportButtons
              section="blogs"
              sectionTitle="DU SOL Blogs"
              totalCount={items.length}
              selectedIds={selectedIds}
              onImportSuccess={() => void fetchItems()}
            />
          ) : (
            <div className="text-xs text-slate-500 font-medium">
              Live at{" "}
              <Link href="/news" target="_blank" className="text-[#652a7c] font-bold hover:underline">
                /news
              </Link>{" "}
              &amp; synced with Homepage Notices
            </div>
          )}

          <div className="flex items-center gap-2.5 ml-auto">
            {!isNews && (
              <Link
                href="/admin/blogs/categories"
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700"
              >
                Manage Categories
              </Link>
            )}
            <Link
              href={`${adminBasePath}/new`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#652a7c] hover:bg-[#522166] text-white text-xs font-bold shadow-md shadow-[#652a7c]/20 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isNews ? "Publish News" : "Write New Article"}</span>
            </Link>
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isNews ? "Total News" : "Total Articles"}
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1">{stats.total}</div>
          </div>
          <div className="bg-white rounded-2xl border border-emerald-200/80 p-4 shadow-xs">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Published Live
            </div>
            <div className="text-2xl font-black text-emerald-700 mt-1">{stats.published}</div>
          </div>
          <div className="bg-white rounded-2xl border border-amber-200/80 p-4 shadow-xs">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
              Drafts
            </div>
            <div className="text-2xl font-black text-amber-700 mt-1">{stats.drafts}</div>
          </div>
          <div className="bg-white rounded-2xl border border-purple-200/80 p-4 shadow-xs">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#652a7c]">
              With Cover Media
            </div>
            <div className="text-2xl font-black text-[#652a7c] mt-1">{stats.withMedia}</div>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
            <button type="button" onClick={() => setSuccessMsg(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${isNews ? "news" : "articles"} by title, slug, category, or author...`}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:border-[#652a7c] focus:ring-2 focus:ring-[#652a7c]/10 outline-none text-xs sm:text-sm"
              />
            </div>

            <div className="flex flex-wrap sm:flex-nowrap gap-2.5">
              <FilterDropdown
                title="Category"
                value={categoryFilter}
                widthClass="sm:w-52"
                onChange={setCategoryFilter}
                options={[
                  { value: "all", label: "All Categories", count: items.length },
                  ...categories.map((cat) => ({
                    value: cat,
                    label: cat,
                    count: items.filter((i) => i.category === cat).length,
                  })),
                ]}
              />

              <FilterDropdown
                title="Status"
                value={statusFilter}
                widthClass="sm:w-40"
                onChange={setStatusFilter}
                options={[
                  { value: "all", label: "All Status", count: items.length },
                  { value: "published", label: "Published", count: stats.published },
                  { value: "draft", label: "Draft", count: stats.drafts },
                ]}
              />

              <FilterDropdown
                title="Timeframe"
                value={timeRange}
                widthClass="sm:w-44"
                onChange={(v) => setTimeRange(v as TimeRangeValue)}
                options={[
                  { value: "overall", label: "Overall", count: items.length },
                  { value: "weekly", label: "Weekly", count: stats.weekly },
                  { value: "monthly", label: "Monthly", count: stats.monthly },
                  { value: "3-monthly", label: "3 Monthly", count: stats.threeMonthly },
                  { value: "6-monthly", label: "6 Monthly", count: stats.sixMonthly },
                  { value: "1-year", label: "1 Year", count: stats.oneYear },
                  { value: "custom", label: "Custom Range" },
                ]}
              />

              <FilterDropdown
                title="Sort Order"
                value={sortBy}
                widthClass="sm:w-44"
                align="right"
                onChange={(v) => setSortBy(v as SortValue)}
                options={[
                  { value: "overall", label: "Overall" },
                  { value: "latest", label: "Latest Uploaded" },
                  { value: "oldest", label: "Oldest Uploaded" },
                  { value: "recently-updated", label: "Recently Updated" },
                  { value: "manual", label: "Manual Position" },
                ]}
              />
            </div>
          </div>

          {timeRange === "custom" && (
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
              <span className="font-bold text-slate-600">Date Range:</span>
              <input
                type="date"
                value={customFromDate}
                onChange={(e) => setCustomFromDate(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200"
              />
              <span className="text-slate-400">to</span>
              <input
                type="date"
                value={customToDate}
                onChange={(e) => setCustomToDate(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200"
              />
            </div>
          )}

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-400 font-semibold">Active Filters:</span>
              {categoryFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setCategoryFilter("all")}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-50 text-[#652a7c] font-bold"
                >
                  {categoryFilter} <X className="w-3 h-3" />
                </button>
              )}
              {statusFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setStatusFilter("all")}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-50 text-[#652a7c] font-bold"
                >
                  {statusFilter} <X className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={clearFilters}
                className="text-slate-500 hover:text-rose-600 underline font-semibold ml-auto cursor-pointer"
              >
                Clear All
              </button>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-16 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
              <span className="w-7 h-7 border-3 border-[#652a7c]/20 border-t-[#652a7c] rounded-full animate-spin" />
              <span>Loading {isNews ? "news" : "articles"}...</span>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-16 text-center space-y-3">
              {isNews ? (
                <Newspaper className="w-10 h-10 text-slate-300 mx-auto" />
              ) : (
                <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
              )}
              <h3 className="text-sm font-bold text-slate-800">
                No {isNews ? "news items" : "articles"} matched your criteria
              </h3>
              <Link
                href={`${adminBasePath}/new`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#652a7c] text-white text-xs font-bold"
              >
                <PlusCircle className="w-4 h-4" />
                Create {isNews ? "News Article" : "First Blog"}
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4 w-10">
                      <input
                        type="checkbox"
                        checked={
                          filteredItems.length > 0 &&
                          selectedIds.length === filteredItems.length
                        }
                        onChange={toggleSelectAll}
                        className="rounded text-[#652a7c]"
                      />
                    </th>
                    <th className="py-3 px-4">{isNews ? "Headline" : "Article"}</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Updated</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredItems.map((item) => {
                    const thumb = item.coverImage || item.featuredImage;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(item.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedIds((prev) => [...prev, item.id]);
                              } else {
                                setSelectedIds((prev) => prev.filter((id) => id !== item.id));
                              }
                            }}
                            className="rounded text-[#652a7c]"
                          />
                        </td>
                        <td className="py-3.5 px-4 max-w-md">
                          <div className="flex items-center gap-3">
                            {thumb ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={thumb}
                                alt={item.title}
                                className="w-12 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-9 rounded-lg bg-purple-50 text-[#652a7c] flex items-center justify-center shrink-0">
                                <FileText className="w-4 h-4" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <Link
                                href={`${adminBasePath}/${item.id}/edit`}
                                className="font-bold text-slate-900 hover:text-[#652a7c] line-clamp-1"
                              >
                                {item.title}
                              </Link>
                              <div className="text-[11px] text-slate-400 font-mono truncate mt-0.5">
                                {publicBasePath}/{item.slug} ·{" "}
                                {item.readTime || estimateReadingTime(item.content)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-1 rounded-full bg-purple-50 text-[#652a7c] font-bold text-[11px]">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => void handleTogglePublish(item)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                              item.status === "published"
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                            }`}
                            title="Click to toggle Published / Draft"
                          >
                            {item.status === "published" ? (
                              <Eye className="w-3 h-3" />
                            ) : (
                              <EyeOff className="w-3 h-3" />
                            )}
                            <span>{item.status === "published" ? "Published" : "Draft"}</span>
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap" suppressHydrationWarning>
                          {new Date(item.updatedAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            timeZone: "Asia/Kolkata",
                          })}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPreviewItem(item)}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-[#652a7c] hover:bg-purple-50 cursor-pointer"
                              title="Preview"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {item.status === "published" && (
                              <Link
                                href={`${publicBasePath}/${item.slug}`}
                                target="_blank"
                                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50"
                                title="View Live"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </Link>
                            )}
                            <Link
                              href={`${adminBasePath}/${item.id}/edit`}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:text-[#652a7c] hover:border-[#652a7c]/40"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <BlogPreviewModal
          open={Boolean(previewItem)}
          onClose={() => setPreviewItem(null)}
          title={previewItem.title}
          slug={previewItem.slug}
          status={previewItem.status === "published" ? "published" : "draft"}
          category={previewItem.category}
          readTime={previewItem.readTime || estimateReadingTime(previewItem.content)}
          author={previewItem.author}
          coverImage={previewItem.coverImage || previewItem.featuredImage}
          coverImageAlt={previewItem.coverImageAlt}
          headerBgImage={previewItem.headerBgImage}
          headerBgAlt={previewItem.headerBgAlt}
          headerFgImage={previewItem.headerFgImage}
          headerFgAlt={previewItem.headerFgAlt}
          excerpt={previewItem.excerpt}
          content={previewItem.content}
          tags={previewItem.tags}
          youtubeVideos={previewItem.youtubeVideos}
          uploadedVideos={previewItem.uploadedVideos}
          faqs={previewItem.faqs}
          customFormHtml={previewItem.customFormHtml}
          googleFormUrl={previewItem.googleFormUrl}
          showPublicLink={previewItem.status === "published"}
          mode={mode}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Delete {isNews ? "News Article" : "Blog Article"}?
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Are you sure you want to permanently delete{" "}
                  <strong className="text-slate-900">&quot;{deleteTarget.title}&quot;</strong>? This
                  cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayoutWrapper>
  );
}
