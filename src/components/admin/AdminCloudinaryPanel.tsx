"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Copy, Trash2, RefreshCw } from "lucide-react";
import { apiMutate } from "@/lib/api-client";

interface CloudinaryAsset {
  publicId: string;
  url: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
  createdAt: string;
  storage?: "local" | "cloudinary";
}

export function AdminCloudinaryPanel() {
  const [assets, setAssets] = useState<CloudinaryAsset[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/cloudinary");
      const data = (await res.json()) as {
        ok: boolean;
        configured?: boolean;
        assets?: CloudinaryAsset[];
      };
      if (res.ok && data.ok) {
        setConfigured(Boolean(data.configured));
        setAssets(data.assets ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleDelete(publicId: string) {
    if (!window.confirm(`Delete "${publicId}" from media storage?`)) return;
    const res = await apiMutate("/api/admin/cloudinary", "DELETE", {
      publicId,
    });
    if (res.ok) {
      await load();
    }
  }

  function copyUrl(asset: CloudinaryAsset) {
    void navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.publicId);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-white border border-slate-200 p-4">
        <div>
          <h2 className="font-serif text-lg text-slate-900">
            Media Library (Local Server & Cloudinary)
          </h2>
          <p className="text-xs text-slate-500">
            All images stored locally in `storage/uploads/` or Cloudinary `mme-cms/`.
          </p>
        </div>
        <button
          onClick={() => void load()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="p-10 bg-white border border-slate-200 text-center text-sm text-slate-500">
          Loading Cloudinary assets...
        </div>
      ) : !configured ? (
        <div className="p-10 bg-white border border-slate-200 text-center text-sm text-amber-700">
          Cloudinary is not configured in `.env`.
        </div>
      ) : assets.length === 0 ? (
        <div className="p-10 bg-white border border-slate-200 text-center text-sm text-slate-500">
          No images uploaded to `mme-cms/` yet. Use the upload button inside any editor to upload images.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {assets.map((asset) => (
            <div
              key={asset.publicId}
              className="bg-white border border-slate-200 overflow-hidden flex flex-col"
            >
              <div className="aspect-video bg-slate-100 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.url}
                  alt={asset.publicId}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-mono text-slate-700 truncate">
                      {asset.publicId
                        .replace("mme-cms/", "")
                        .replace("local:", "")}
                    </p>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 bg-slate-100 text-slate-600 shrink-0">
                      {asset.storage === "local" ? "LOCAL" : "CLOUD"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {asset.width ?? "?"}×{asset.height ?? "?"} ·{" "}
                    {Math.round(asset.bytes / 1024)} KB
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => copyUrl(asset)}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 border border-slate-300 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedId === asset.publicId ? "Copied" : "Copy URL"}
                  </button>
                  <button
                    onClick={() => void handleDelete(asset.publicId)}
                    className="p-1.5 border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                    title="Delete from Cloudinary"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
