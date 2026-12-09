"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, X, CheckCircle2, FolderOpen, Link as LinkIcon, AlertCircle } from "lucide-react";
import { MediaLibraryModal, ALLOWED_IMAGE_ACCEPT, validateImageFile } from "./MediaLibraryModal";
import { sanitizeSafeUrl } from "@/lib/sanitize";

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  aspectRatio?: string;
  hint?: string;
}

export function ImageUploader({
  value,
  onChange,
  label = "Featured Image",
  aspectRatio = "aspect-video",
  hint,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (file: File) => {
    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.url) {
        setError(data?.error || "Upload failed");
        setUploading(false);
        return;
      }

      setImgBroken(false);
      onChange(data.url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (file) {
      void uploadFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void uploadFile(file);
    }
  };

  const handleManualUrlChange = (raw: string) => {
    setImgBroken(false);
    if (!raw.trim()) {
      setError(null);
      onChange("");
      return;
    }
    const safe = sanitizeSafeUrl(raw);
    if (safe) {
      setError(null);
      onChange(safe);
    } else {
      onChange(raw);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLibraryOpen(true)}
            className="text-[11px] font-semibold text-[#652a7c] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <FolderOpen className="w-3 h-3" />
            <span>Media Library</span>
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => setManualInput(!manualInput)}
            className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <LinkIcon className="w-3 h-3" />
            <span>{manualInput ? "Hide URL" : "Paste URL"}</span>
          </button>
        </div>
      </div>

      {hint && <p className="text-[11px] text-slate-500">{hint}</p>}

      {manualInput && (
        <input
          type="text"
          value={value}
          onChange={(e) => handleManualUrlChange(e.target.value)}
          placeholder="https://example.com/image.webp or /uploads/..."
          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-[#652a7c] focus:ring-2 focus:ring-[#652a7c]/10 outline-none text-xs text-slate-900 font-mono"
        />
      )}

      {error && (
        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {value ? (
        <div className="space-y-2">
          <div
            className={`relative w-full ${aspectRatio} rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 group`}
          >
            {imgBroken ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-slate-100">
                <AlertCircle className="w-6 h-6 text-amber-500 mb-1" />
                <p className="text-xs font-semibold text-slate-600">Preview failed to load</p>
                <p className="text-[10px] text-slate-400 truncate max-w-full mt-0.5">{value}</p>
              </div>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={value}
                alt={label}
                onError={() => setImgBroken(true)}
                className="w-full h-full object-cover"
              />
            )}

            <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
              <label className="px-3 py-1.5 rounded-xl bg-white text-slate-800 hover:bg-slate-100 text-xs font-bold cursor-pointer shadow-sm">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ALLOWED_IMAGE_ACCEPT}
                  onChange={handleFileChange}
                  className="hidden"
                />
                {uploading ? "Uploading..." : "Replace"}
              </label>
              <button
                type="button"
                onClick={() => setLibraryOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-[#652a7c] text-white hover:bg-[#522166] text-xs font-bold cursor-pointer shadow-sm"
              >
                Library
              </button>
              <button
                type="button"
                onClick={() => {
                  setImgBroken(false);
                  onChange("");
                }}
                className="p-1.5 rounded-xl bg-rose-600 text-white hover:bg-rose-700 cursor-pointer shadow-sm"
                title="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium truncate">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate font-mono">{value}</span>
          </div>
        </div>
      ) : (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-2xl cursor-pointer transition-all text-center ${
            isDragging
              ? "border-[#652a7c] bg-purple-50"
              : "border-slate-300 bg-slate-50/70 hover:border-[#652a7c] hover:bg-purple-50/30"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_IMAGE_ACCEPT}
            onChange={handleFileChange}
            className="hidden"
            disabled={uploading}
          />
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <span className="w-6 h-6 border-2 border-[#652a7c]/20 border-t-[#652a7c] rounded-full animate-spin" />
              <span className="text-xs font-bold text-slate-600">Uploading...</span>
            </div>
          ) : (
            <>
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#652a7c] flex items-center justify-center mb-2">
                <UploadCloud className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-700">Click or drag image to upload</p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                JPG, PNG, WebP, GIF, AVIF, SVG (max 5MB)
              </p>
            </>
          )}
        </label>
      )}

      <MediaLibraryModal
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        onSelect={(url) => {
          setImgBroken(false);
          setError(null);
          onChange(url);
        }}
        title={`Select ${label}`}
      />
    </div>
  );
}
