"use client";

import React, { useCallback, useRef, useState } from "react";
import { Upload, Loader2, ImageIcon, FolderOpen, X, Trash2 } from "lucide-react";
import { apiMutate } from "@/lib/api-client";
import { useModalLock } from "@/lib/useModalLock";

interface CloudinaryAsset {
  publicId: string;
  url: string;
  format: string;
  bytes: number;
  storage?: "local" | "cloudinary";
}

interface CloudinaryImageUploadProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder:
    | "people"
    | "students"
    | "facilities"
    | "research"
    | "alumni"
    | "media"
    | "rooms"
    | "general"
    | "posters";
}

export function CloudinaryImageUpload({
  label,
  value,
  onChange,
  folder,
}: CloudinaryImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [assets, setAssets] = useState<CloudinaryAsset[]>([]);
  const [loadingAssets, setLoadingAssets] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [storageTarget, setStorageTarget] = useState<"local" | "cloudinary">("local");

  const isCloudinaryUrl = value.includes("res.cloudinary.com");
  const isLocalUploadUrl = value.startsWith("/api/media/uploads/");
  const isManagedMediaUrl = isCloudinaryUrl || isLocalUploadUrl;

  async function handleDeleteFromCloud() {
    if (!isManagedMediaUrl) {
      onChange("");
      return;
    }
    const targetLabel = isLocalUploadUrl ? "local server storage" : "Cloudinary";
    if (!window.confirm(`Remove this image and delete it from ${targetLabel}?`)) {
      return;
    }
    setDeleting(true);
    setError(null);
    try {
      const res = await apiMutate("/api/admin/cloudinary", "DELETE", {
        url: value,
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || `Failed to delete from ${targetLabel}`);
        return;
      }
      onChange("");
    } catch {
      setError(`Network error deleting from ${targetLabel}`);
    } finally {
      setDeleting(false);
    }
  }

  const closeLibrary = useCallback(() => setLibraryOpen(false), []);
  useModalLock(libraryOpen, closeLibrary);

  async function uploadFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be smaller than 10 MB.");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      formData.append("storageTarget", storageTarget);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        ok: boolean;
        url?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.url) {
        setError(data.error || "Upload failed");
        return;
      }

      onChange(data.url);
    } catch {
      setError("Network error during upload");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) await uploadFile(file);
  }

  async function openLibrary() {
    setLibraryOpen(true);
    setLoadingAssets(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/cloudinary");
      const data = (await res.json()) as {
        ok: boolean;
        assets?: CloudinaryAsset[];
        error?: string;
      };
      if (res.ok && data.ok) {
        setAssets(data.assets ?? []);
      } else {
        setError(data.error || "Unable to load Cloudinary library");
      }
    } catch {
      setError("Network error loading Cloudinary library");
    } finally {
      setLoadingAssets(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
        {label}
      </label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void uploadFile(file);
        }}
        className={`flex flex-col sm:flex-row gap-3 items-start sm:items-center p-3 border transition-colors ${
          dragging
            ? "border-amber-600 bg-amber-50/50"
            : "border-slate-200 bg-slate-50/50"
        }`}
      >
        <div className="w-16 h-16 border border-slate-200 bg-slate-100 flex items-center justify-center overflow-hidden shrink-0">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon className="w-5 h-5 text-slate-400" />
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/media/... or https://res.cloudinary.com/..."
            className="w-full px-3 py-2 border border-slate-300 text-sm bg-white focus:outline-none focus:border-slate-900"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 disabled:opacity-60 cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              {uploading ? "Uploading..." : "Upload / Drop Image"}
            </button>
            <select
              value={storageTarget}
              onChange={(e) =>
                setStorageTarget(e.target.value as "local" | "cloudinary")
              }
              aria-label="Upload destination"
              className="px-2 py-1.5 text-xs border border-slate-300 bg-white text-slate-700"
            >
              <option value="local">Store: Local Server</option>
              <option value="cloudinary">Store: Cloudinary</option>
            </select>
            <button
              type="button"
              onClick={() => void openLibrary()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              Browse Media
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Clear
              </button>
            )}
            {isManagedMediaUrl && (
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleDeleteFromCloud()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-60 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                {deleting
                  ? "Deleting..."
                  : isLocalUploadUrl
                    ? "Delete Local File"
                    : "Delete from Cloud"}
              </button>
            )}
            {error && <span className="text-xs text-red-600">{error}</span>}
          </div>
        </div>
      </div>

      {libraryOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Cloudinary Media Picker"
          onClick={closeLibrary}
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 w-full max-w-3xl max-h-[80vh] flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between p-4 border-b border-slate-200 shrink-0">
              <h3 className="font-serif text-lg text-slate-900">
                Select Media (Local Server & Cloudinary)
              </h3>
              <button
                type="button"
                onClick={closeLibrary}
                aria-label="Close library"
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div
              data-lenis-prevent
              className="p-4 overflow-y-auto overscroll-contain flex-1"
            >
              {loadingAssets ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  Loading assets...
                </p>
              ) : assets.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  No uploaded images in Cloudinary yet.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {assets.map((asset) => (
                    <button
                      key={asset.publicId}
                      type="button"
                      onClick={() => {
                        onChange(asset.url);
                        setLibraryOpen(false);
                      }}
                      className="group border border-slate-200 hover:border-amber-600 text-left overflow-hidden cursor-pointer"
                    >
                      <div className="aspect-square bg-slate-100 overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={asset.url}
                          alt={asset.publicId}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <p className="p-1.5 text-[10px] font-mono text-slate-600 truncate">
                        {asset.storage === "local" ? "[Local] " : "[Cloud] "}
                        {asset.publicId
                          .replace("mme-cms/", "")
                          .replace("local:", "")}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
