"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp, ArrowDown, Save } from "lucide-react";
import { CloudinaryImageUpload } from "@/components/admin/CloudinaryImageUpload";
import type { HomepageSectionConfig, SiteConfigData } from "@/types";

export function AdminSettingsPanel() {
  const [siteConfig, setSiteConfig] = useState<SiteConfigData | null>(null);
  const [sections, setSections] = useState<HomepageSectionConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/settings");
        const data = (await res.json()) as {
          ok: boolean;
          items?: Array<{ key: string; value: unknown }>;
        };
        if (res.ok && data.ok && data.items) {
          for (const item of data.items) {
            if (item.key === "site_config") {
              setSiteConfig(item.value as SiteConfigData);
            }
            if (item.key === "homepage_sections" && Array.isArray(item.value)) {
              setSections(
                [...(item.value as HomepageSectionConfig[])].sort(
                  (a, b) => a.order - b.order
                )
              );
            }
          }
        }
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function saveAll(e: React.FormEvent) {
    e.preventDefault();
    if (!siteConfig) return;
    setSaving(true);
    setMsg(null);
    try {
      await Promise.all([
        fetch("/api/admin/settings/site_config", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value: siteConfig }),
        }),
        fetch("/api/admin/settings/homepage_sections", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            value: sections.map((sec, idx) => ({ ...sec, order: idx + 1 })),
          }),
        }),
      ]);
      setMsg("Site settings and homepage layout saved & revalidated.");
    } finally {
      setSaving(false);
    }
  }

  function moveSection(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setSections(copy.map((s, idx) => ({ ...s, order: idx + 1 })));
  }

  if (loading || !siteConfig) {
    return (
      <div className="p-10 bg-white border border-slate-200 text-center text-sm text-slate-500">
        Loading site settings...
      </div>
    );
  }

  return (
    <form onSubmit={saveAll} className="space-y-6">
      {msg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
          {msg}
        </div>
      )}

      <div className="bg-white border border-slate-200 p-6 space-y-4">
        <h2 className="font-serif text-xl text-slate-900">
          Department Contact & Hero Settings
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Office Email
            </label>
            <input
              type="email"
              value={siteConfig.email}
              onChange={(e) =>
                setSiteConfig({ ...siteConfig, email: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              HOD Email
            </label>
            <input
              type="email"
              value={siteConfig.hodEmail}
              onChange={(e) =>
                setSiteConfig({ ...siteConfig, hodEmail: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Phone / PBX
            </label>
            <input
              type="text"
              value={siteConfig.phone}
              onChange={(e) =>
                setSiteConfig({ ...siteConfig, phone: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Hero Subtitle
          </label>
          <input
            type="text"
            value={siteConfig.heroSubtitle}
            onChange={(e) =>
              setSiteConfig({ ...siteConfig, heroSubtitle: e.target.value })
            }
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CloudinaryImageUpload
            label="Homepage Hero Image"
            value={siteConfig.heroImage}
            onChange={(url) => setSiteConfig({ ...siteConfig, heroImage: url })}
            folder="general"
          />
          <CloudinaryImageUpload
            label="Homepage Facilities Banner Image"
            value={siteConfig.facilitiesBannerImage}
            onChange={(url) =>
              setSiteConfig({ ...siteConfig, facilitiesBannerImage: url })
            }
            folder="facilities"
          />
          <CloudinaryImageUpload
            label="Homepage Legacy Section Image"
            value={siteConfig.legacyImage ?? "/media/legacy-foundry.jpg"}
            onChange={(url) =>
              setSiteConfig({ ...siteConfig, legacyImage: url })
            }
            folder="general"
          />
          <CloudinaryImageUpload
            label="About Page Hero Building Image"
            value={siteConfig.aboutHeroImage ?? "/media/building_image.jpeg"}
            onChange={(url) =>
              setSiteConfig({ ...siteConfig, aboutHeroImage: url })
            }
            folder="general"
          />
          <CloudinaryImageUpload
            label="Research Spotlight Image"
            value={siteConfig.spotlightImage ?? "/media/research-spotlight.jpg"}
            onChange={(url) =>
              setSiteConfig({ ...siteConfig, spotlightImage: url })
            }
            folder="research"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 p-6 space-y-4">
        <h2 className="font-serif text-xl text-slate-900">
          Homepage Section Visibility & Order
        </h2>
        <div className="divide-y divide-slate-200 border border-slate-200">
          {sections.map((sec, idx) => (
            <div
              key={sec.id}
              className="p-3.5 flex items-center justify-between gap-4"
            >
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sec.enabled}
                  onChange={(e) => {
                    const copy = [...sections];
                    copy[idx] = { ...sec, enabled: e.target.checked };
                    setSections(copy);
                  }}
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {sec.title}
                  </p>
                  <p className="text-xs font-mono text-slate-500">
                    {sec.telemetry} ({sec.type})
                  </p>
                </div>
              </label>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 border border-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === sections.length - 1}
                  className="p-1.5 border border-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
      >
        <Save className="w-4 h-4" />
        {saving ? "Saving..." : "Save Site Settings"}
      </button>
    </form>
  );
}
