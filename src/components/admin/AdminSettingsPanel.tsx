"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp, ArrowDown, Save, Plus, Trash2 } from "lucide-react";
import { apiMutate } from "@/lib/api-client";
import { CloudinaryImageUpload } from "@/components/admin/CloudinaryImageUpload";
import type {
  HeroSlide,
  HomepageSectionConfig,
  SiteAnnouncement,
  SiteConfigData,
} from "@/types";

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
        apiMutate("/api/admin/settings/site_config", "PATCH", {
          value: siteConfig,
        }),
        apiMutate("/api/admin/settings/homepage_sections", "PATCH", {
          value: sections.map((sec, idx) => ({ ...sec, order: idx + 1 })),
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

      {/* Hero Carousel Slides */}
      <div className="bg-white border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl text-slate-900">
              Homepage Hero Carousel Slides
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Multiple background slides shown automatically in the homepage hero banner.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const slides = siteConfig.heroSlides ?? [];
              const nextSlide: HeroSlide = {
                id: `slide-${Date.now()}`,
                image: "/media/building_image.jpeg",
                eyebrow: "Department Showcase",
                caption: "Metallurgical & Materials Engineering — IIT Kharagpur",
              };
              setSiteConfig({
                ...siteConfig,
                heroSlides: [...slides, nextSlide],
              });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer self-start"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Slide
          </button>
        </div>

        <div className="space-y-4">
          {(siteConfig.heroSlides ?? []).map((slide, idx) => (
            <div
              key={slide.id || idx}
              className="border border-slate-200 p-4 bg-slate-50/70 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Slide #{idx + 1}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      const copy = [...(siteConfig.heroSlides ?? [])];
                      const [moved] = copy.splice(idx, 1);
                      copy.splice(idx - 1, 0, moved);
                      setSiteConfig({ ...siteConfig, heroSlides: copy });
                    }}
                    className="p-1.5 bg-white border border-slate-200 disabled:opacity-40 cursor-pointer"
                    title="Move Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === (siteConfig.heroSlides?.length ?? 1) - 1}
                    onClick={() => {
                      const copy = [...(siteConfig.heroSlides ?? [])];
                      const [moved] = copy.splice(idx, 1);
                      copy.splice(idx + 1, 0, moved);
                      setSiteConfig({ ...siteConfig, heroSlides: copy });
                    }}
                    className="p-1.5 bg-white border border-slate-200 disabled:opacity-40 cursor-pointer"
                    title="Move Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const filtered = (siteConfig.heroSlides ?? []).filter(
                        (_, i) => i !== idx
                      );
                      setSiteConfig({ ...siteConfig, heroSlides: filtered });
                    }}
                    className="p-1.5 bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                    title="Delete Slide"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Eyebrow Tag
                  </label>
                  <input
                    value={slide.eyebrow ?? ""}
                    onChange={(e) => {
                      const copy = [...(siteConfig.heroSlides ?? [])];
                      copy[idx] = { ...slide, eyebrow: e.target.value };
                      setSiteConfig({ ...siteConfig, heroSlides: copy });
                    }}
                    placeholder="e.g. Est. 1954 · Department Complex"
                    className="w-full px-3 py-2 border border-slate-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Caption
                  </label>
                  <input
                    value={slide.caption ?? ""}
                    onChange={(e) => {
                      const copy = [...(siteConfig.heroSlides ?? [])];
                      copy[idx] = { ...slide, caption: e.target.value };
                      setSiteConfig({ ...siteConfig, heroSlides: copy });
                    }}
                    placeholder="Caption shown on the hero bottom strip"
                    className="w-full px-3 py-2 border border-slate-300 bg-white text-sm"
                  />
                </div>
              </div>

              <CloudinaryImageUpload
                label={`Slide #${idx + 1} Image`}
                value={slide.image}
                onChange={(url) => {
                  const copy = [...(siteConfig.heroSlides ?? [])];
                  copy[idx] = { ...slide, image: url };
                  setSiteConfig({ ...siteConfig, heroSlides: copy });
                }}
                folder="general"
              />
            </div>
          ))}
          {(siteConfig.heroSlides?.length ?? 0) === 0 && (
            <p className="text-xs text-slate-500 italic">
              No custom hero slides configured yet. Default department showcase slides will display.
            </p>
          )}
        </div>
      </div>

      {/* Side News / Admissions Ribbon */}
      <div className="bg-white border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl text-slate-900">
              Side Current News & Admissions Sticker Ribbon
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Rectangular sticker docked on the right side of the hero for admissions, symposia, and urgent notices.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const items = siteConfig.announcements ?? [];
              const nextNotice: SiteAnnouncement = {
                id: `notice-${Date.now()}`,
                badge: "NEW NOTICE",
                title: "PhD & M.Tech Admissions Open",
                linkLabel: "Apply / Details",
                href: "/admissions",
                accent: "copper",
                enabled: true,
              };
              setSiteConfig({
                ...siteConfig,
                announcements: [...items, nextNotice],
              });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-700 text-white text-xs font-semibold hover:bg-amber-800 cursor-pointer self-start"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Notice
          </button>
        </div>

        <div className="space-y-3">
          {(siteConfig.announcements ?? []).map((item, idx) => (
            <div
              key={item.id || idx}
              className="border border-slate-200 p-4 bg-slate-50/70 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.enabled}
                    onChange={(e) => {
                      const copy = [...(siteConfig.announcements ?? [])];
                      copy[idx] = { ...item, enabled: e.target.checked };
                      setSiteConfig({ ...siteConfig, announcements: copy });
                    }}
                  />
                  Show this notice on homepage
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const filtered = (siteConfig.announcements ?? []).filter(
                      (_, i) => i !== idx
                    );
                    setSiteConfig({ ...siteConfig, announcements: filtered });
                  }}
                  className="p-1.5 bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                  title="Remove Notice"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Badge Text
                  </label>
                  <input
                    value={item.badge}
                    onChange={(e) => {
                      const copy = [...(siteConfig.announcements ?? [])];
                      copy[idx] = { ...item, badge: e.target.value };
                      setSiteConfig({ ...siteConfig, announcements: copy });
                    }}
                    placeholder="ADMISSIONS 2026"
                    className="w-full px-2.5 py-2 border border-slate-300 bg-white text-xs"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Notice Headline
                  </label>
                  <input
                    value={item.title}
                    onChange={(e) => {
                      const copy = [...(siteConfig.announcements ?? [])];
                      copy[idx] = { ...item, title: e.target.value };
                      setSiteConfig({ ...siteConfig, announcements: copy });
                    }}
                    placeholder="Ph.D. & M.Tech Autumn Admissions Open"
                    className="w-full px-2.5 py-2 border border-slate-300 bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Link Label
                  </label>
                  <input
                    value={item.linkLabel}
                    onChange={(e) => {
                      const copy = [...(siteConfig.announcements ?? [])];
                      copy[idx] = { ...item, linkLabel: e.target.value };
                      setSiteConfig({ ...siteConfig, announcements: copy });
                    }}
                    placeholder="View Call"
                    className="w-full px-2.5 py-2 border border-slate-300 bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Target Link / URL
                  </label>
                  <input
                    value={item.href}
                    onChange={(e) => {
                      const copy = [...(siteConfig.announcements ?? [])];
                      copy[idx] = { ...item, href: e.target.value };
                      setSiteConfig({ ...siteConfig, announcements: copy });
                    }}
                    placeholder="/admissions"
                    className="w-full px-2.5 py-2 border border-slate-300 bg-white text-xs font-mono"
                  />
                </div>
              </div>

              <div className="max-w-xs">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Sticker Accent Color
                </label>
                <select
                  value={item.accent ?? "copper"}
                  onChange={(e) => {
                    const copy = [...(siteConfig.announcements ?? [])];
                    copy[idx] = {
                      ...item,
                      accent: e.target.value as "copper" | "emerald" | "navy",
                    };
                    setSiteConfig({ ...siteConfig, announcements: copy });
                  }}
                  className="w-full px-2.5 py-2 border border-slate-300 bg-white text-xs"
                >
                  <option value="copper">Copper Amber</option>
                  <option value="emerald">Emerald Green</option>
                  <option value="navy">Department Navy</option>
                </select>
              </div>
            </div>
          ))}
          {(siteConfig.announcements?.length ?? 0) === 0 && (
            <p className="text-xs text-slate-500 italic">
              No notices added. Click &ldquo;Add Notice&rdquo; to display a live sticky ribbon on the homepage.
            </p>
          )}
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
