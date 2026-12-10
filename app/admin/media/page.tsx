"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  UploadCloud,
  Copy,
  Check,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Search,
  FileText,
  Film,
  Image as ImageIcon,
} from "lucide-react";
import { AdminLayoutWrapper } from "@/components/admin/AdminLayoutWrapper";
import type { MediaItem } from "@/lib/types";

export default function AdminMediaPage() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "image" | "video" | "pdf">("all");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const fetchMedia = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/media");
      const data = await res.json();
      if (res.ok) {
        setMedia(data.media || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/media")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (active && ok) setMedia(data.media || []);
      })
      .catch(console.error)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    setFeedback(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setFeedback({ type: "success", text: `Uploaded "${file.name}" successfully!` });
        void fetchMedia();
      } else {
        setFeedback({ type: "error", text: data.error || "Failed to upload file." });
      }
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Upload failed.",
      });
    } finally {
      setUploading(false);
      setTimeout(() => setFeedback(null), 3500);
    }
  };

  const copyToClipboard = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (item: MediaItem) => {
    if (!confirm(`Delete "${item.name}" permanently?`)) return;

    try {
      const res = await fetch(`/api/admin/media/${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMedia((prev) => prev.filter((m) => m.id !== item.id));
        setFeedback({ type: "success", text: "Asset deleted." });
      } else {
        setFeedback({ type: "error", text: "Failed to delete asset." });
      }
    } catch {
      setFeedback({ type: "error", text: "Network error during delete." });
    }
  };

  const getKind = (item: MediaItem): "image" | "video" | "pdf" => {
    const mime = (item.mimeType || item.type || "").toLowerCase();
    const url = (item.url || "").toLowerCase();
    if (mime.startsWith("video/") || /\.(mp4|webm|ogg|ogv|mov|m4v)$/.test(url)) return "video";
    if (mime === "application/pdf" || url.endsWith(".pdf")) return "pdf";
    return "image";
  };

  const filtered = media.filter((item) => {
    const kind = getKind(item);
    if (typeFilter !== "all" && kind !== typeFilter) return false;
    if (
      search.trim() &&
      !(item.name || "").toLowerCase().includes(search.toLowerCase()) &&
      !(item.url || "").toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <AdminLayoutWrapper
      title="Media Library & Assets"
      subtitle="Upload, preview, copy, and manage images, videos, and PDFs stored in DU SOL cloud/disk storage"
    >
      <div className="space-y-6">
        {/* Top Controls */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: `All (${media.length})` },
                {
                  id: "image",
                  label: `Images (${media.filter((m) => getKind(m) === "image").length})`,
                },
                {
                  id: "video",
                  label: `Videos (${media.filter((m) => getKind(m) === "video").length})`,
                },
                {
                  id: "pdf",
                  label: `PDFs (${media.filter((m) => getKind(m) === "pdf").length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  typeFilter === tab.id
                    ? "bg-[#652a7c] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search files..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#652a7c]"
              />
            </div>

            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#652a7c] hover:bg-[#522166] text-white text-xs font-bold cursor-pointer shrink-0 shadow-sm">
              <UploadCloud className="w-4 h-4" />
              <span>{uploading ? "Uploading..." : "Upload File"}</span>
              <input
                type="file"
                accept="image/*,application/pdf,video/mp4,video/webm,video/ogg,video/quicktime"
                onChange={handleUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              feedback.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-rose-50 border-rose-200 text-rose-700"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Asset Grid */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-xs text-slate-500">
            Loading media assets...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center space-y-2">
            <ImageIcon className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No media files found</p>
            <p className="text-xs text-slate-400">
              Upload images (5MB), PDFs (10MB), or MP4/WebM/MOV videos (4MB).
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((item) => {
              const kind = getKind(item);
              const sizeKb = Math.max(1, Math.round((item.size || 0) / 1024));
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative aspect-video bg-slate-100 border-b border-slate-100 flex items-center justify-center overflow-hidden">
                    {kind === "image" ? (
                      <Image
                        src={item.url}
                        alt={item.name}
                        fill
                        sizes="300px"
                        className="object-cover"
                        unoptimized
                      />
                    ) : kind === "video" ? (
                      <video
                        src={item.url}
                        controls
                        preload="metadata"
                        className="w-full h-full object-cover bg-black"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 text-rose-600">
                        <FileText className="w-10 h-10" />
                        <span className="text-[11px] font-bold uppercase">PDF Document</span>
                      </div>
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-900/75 text-white text-[10px] font-bold uppercase flex items-center gap-1">
                      {kind === "video" && <Film className="w-2.5 h-2.5" />}
                      {kind === "pdf" && <FileText className="w-2.5 h-2.5" />}
                      {kind === "image" && <ImageIcon className="w-2.5 h-2.5" />}
                      {kind}
                    </span>
                  </div>

                  <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-900 truncate" title={item.name}>
                        {item.name}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono truncate mt-0.5">
                        {sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`} ·{" "}
                        {item.storage || "local"}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => copyToClipboard(item.url, item.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-50 text-[#652a7c] hover:bg-purple-100 text-[11px] font-bold cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedId === item.id ? "Copied" : "Copy URL"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Delete Asset"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayoutWrapper>
  );
}
