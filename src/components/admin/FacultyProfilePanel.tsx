"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Save,
  ExternalLink,
  Loader2,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  FileText,
  Link2,
  X,
} from "lucide-react";
import { apiMutate } from "@/lib/api-client";
import { CloudinaryImageUpload } from "@/components/admin/CloudinaryImageUpload";

interface PublicationRow {
  title: string;
  journal: string;
  year: number;
  doi?: string;
  linkUrl?: string;
  fileUrl?: string;
}

export function FacultyProfilePanel() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchingLinkedin, setFetchingLinkedin] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [office, setOffice] = useState("");
  const [image, setImage] = useState("");
  const [posterImage, setPosterImage] = useState("");
  const [profileUrl, setProfileUrl] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  const [linkedinId, setLinkedinId] = useState("");
  const [googleScholar, setGoogleScholar] = useState("");
  const [orcid, setOrcid] = useState("");
  const [researchGate, setResearchGate] = useState("");
  const [github, setGithub] = useState("");
  const [twitter, setTwitter] = useState("");
  const [website, setWebsite] = useState("");

  const [educationText, setEducationText] = useState("");
  const [interestsText, setInterestsText] = useState("");
  const [specsText, setSpecsText] = useState("");
  const [coursesText, setCoursesText] = useState("");
  const [labsText, setLabsText] = useState("");
  const [publications, setPublications] = useState<PublicationRow[]>([]);

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      try {
        const res = await fetch("/api/portal/profile");
        const data = (await res.json()) as {
          ok: boolean;
          error?: string;
          profile?: {
            slug: string;
            name: string;
            designation: string;
            email: string;
            phone: string;
            office: string;
            image: string;
            posterImage: string;
            profileUrl: string;
            isPublished?: boolean;
            linkedinId: string;
            socialLinks?: Record<string, string>;
            education: string[];
            researchInterests: string[];
            areasOfSpecialization: string[];
            coursesTaught: string[];
            laboratories: string[];
            selectedPublications: PublicationRow[];
          };
        };
        if (!res.ok || !data.ok || !data.profile) {
          setMsg({
            type: "err",
            text: data.error || "Unable to load faculty profile.",
          });
          return;
        }
        const p = data.profile;
        setSlug(p.slug);
        setName(p.name);
        setDesignation(p.designation);
        setEmail(p.email);
        setPhone(p.phone);
        setOffice(p.office);
        setImage(p.image);
        setPosterImage(p.posterImage);
        setProfileUrl(p.profileUrl);
        setIsPublished(p.isPublished !== false);
        setLinkedinId(p.linkedinId || p.socialLinks?.linkedin || "");
        setGoogleScholar(p.socialLinks?.googleScholar ?? "");
        setOrcid(p.socialLinks?.orcid ?? "");
        setResearchGate(p.socialLinks?.researchGate ?? "");
        setGithub(p.socialLinks?.github ?? "");
        setTwitter(p.socialLinks?.twitter ?? "");
        setWebsite(p.socialLinks?.website ?? "");
        setEducationText(p.education.join("\n"));
        setInterestsText(p.researchInterests.join("\n"));
        setSpecsText(p.areasOfSpecialization.join("\n"));
        setCoursesText(p.coursesTaught.join("\n"));
        setLabsText(p.laboratories.join("\n"));
        setPublications(p.selectedPublications);
      } finally {
        setLoading(false);
      }
    }
    void loadProfile();
  }, []);

  async function handleFetchLinkedIn() {
    if (!linkedinId.trim()) return;
    setFetchingLinkedin(true);
    setMsg(null);
    try {
      const res = await fetch("/api/media/fetch-linkedin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ linkedinId: linkedinId.trim(), folder: "people" }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        url?: string;
        linkedinId?: string;
        message?: string;
      };
      if (data.linkedinId) setLinkedinId(data.linkedinId);
      if (data.ok && data.url) {
        setImage(data.url);
        setMsg({ type: "ok", text: "LinkedIn portrait fetched and saved." });
      } else {
        setMsg({
          type: "err",
          text:
            data.message ||
            "LinkedIn blocked automated fetch. Please upload a local photo instead.",
        });
      }
    } finally {
      setFetchingLinkedin(false);
    }
  }

  async function handleSave(e: React.FormEvent, publishOverride?: boolean) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const nextPublished =
      publishOverride !== undefined ? publishOverride : isPublished;
    if (publishOverride !== undefined) setIsPublished(publishOverride);

    try {
      const res = await apiMutate("/api/portal/profile", "POST", {
        name,
        designation,
        phone,
        office,
        image,
        posterImage,
        profileUrl,
        isPublished: nextPublished,
        linkedinId,
        socialLinks: {
          linkedin: linkedinId,
          googleScholar,
          orcid,
          researchGate,
          github,
          twitter,
          website,
        },
        education: educationText,
        researchInterests: interestsText,
        areasOfSpecialization: specsText,
        coursesTaught: coursesText,
        laboratories: labsText,
        selectedPublications: publications,
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setMsg({ type: "err", text: data.error || "Failed to save profile." });
        return;
      }
      setMsg({
        type: "ok",
        text: nextPublished
          ? "Faculty profile saved & published live on /people."
          : "Faculty profile saved as Draft (hidden from public directory).",
      });
    } finally {
      setSaving(false);
    }
  }

  function addPublication() {
    setPublications((prev) => [
      {
        title: "",
        journal: "",
        year: new Date().getFullYear(),
        doi: "",
        linkUrl: "",
        fileUrl: "",
      },
      ...prev,
    ]);
  }

  function updatePublication(
    index: number,
    patch: Partial<PublicationRow>
  ) {
    setPublications((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, ...patch } : row))
    );
  }

  function removePublication(index: number) {
    setPublications((prev) => prev.filter((_, idx) => idx !== index));
  }

  if (loading) {
    return (
      <div className="p-10 bg-white border border-slate-200 text-center text-sm text-slate-500">
        Loading your faculty profile...
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void handleSave(e)} className="space-y-6">
      {msg && (
        <div
          className={`p-3 border text-xs font-medium ${
            msg.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Top Action Bar: Publish State + Preview + Live Link */}
      <div className="bg-white border border-slate-300 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-serif text-xl text-slate-900">{name}</h2>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold uppercase border ${
                isPublished
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              {isPublished ? (
                <>
                  <Eye className="w-3 h-3" /> Published
                </>
              ) : (
                <>
                  <EyeOff className="w-3 h-3" /> Draft
                </>
              )}
            </span>
          </div>
          <p className="text-xs font-mono text-slate-500 mt-0.5">{email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-amber-700" />
            Preview Profile
          </button>

          {slug && isPublished && (
            <Link
              href={`/people/${slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800"
            >
              Live Page <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={(e) => void handleSave(e, !isPublished)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60 ${
              isPublished
                ? "border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                : "bg-emerald-700 text-white hover:bg-emerald-800"
            }`}
          >
            {isPublished ? "Unpublish (Draft)" : "Publish Live"}
          </button>
        </div>
      </div>

      {/* Basic Details & Photos */}
      <div className="bg-white border border-slate-300 p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Designation
            </label>
            <input
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Phone
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Office / Room
            </label>
            <input
              value={office}
              onChange={(e) => setOffice(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
        </div>

        <CloudinaryImageUpload
          label="Portrait Image"
          value={image}
          onChange={setImage}
          folder="people"
        />

        <CloudinaryImageUpload
          label="Profile Cover / Poster Banner Photo (Displayed on Profile Page)"
          value={posterImage}
          onChange={setPosterImage}
          folder="posters"
        />

        <div className="p-4 border border-slate-200 bg-slate-50/70 space-y-3">
          <span className="text-xs font-bold uppercase text-slate-700 block">
            Social Media & Academic Handles
          </span>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={linkedinId}
              onChange={(e) => setLinkedinId(e.target.value)}
              placeholder="LinkedIn ID or URL"
              className="flex-1 px-3 py-2 border border-slate-300 text-sm bg-white"
            />
            <button
              type="button"
              disabled={fetchingLinkedin}
              onClick={() => void handleFetchLinkedIn()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#0A66C2] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {fetchingLinkedin ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5 fill-current"
                  aria-hidden="true"
                >
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              )}
              Fetch LinkedIn Photo
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={googleScholar}
              onChange={(e) => setGoogleScholar(e.target.value)}
              placeholder="Google Scholar URL"
              className="px-3 py-2 border border-slate-300 text-xs bg-white"
            />
            <input
              value={orcid}
              onChange={(e) => setOrcid(e.target.value)}
              placeholder="ORCID ID / URL"
              className="px-3 py-2 border border-slate-300 text-xs bg-white"
            />
            <input
              value={researchGate}
              onChange={(e) => setResearchGate(e.target.value)}
              placeholder="ResearchGate URL"
              className="px-3 py-2 border border-slate-300 text-xs bg-white"
            />
            <input
              value={github}
              onChange={(e) => setGithub(e.target.value)}
              placeholder="GitHub username / URL"
              className="px-3 py-2 border border-slate-300 text-xs bg-white"
            />
            <input
              value={twitter}
              onChange={(e) => setTwitter(e.target.value)}
              placeholder="X / Twitter handle"
              className="px-3 py-2 border border-slate-300 text-xs bg-white"
            />
            <input
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="Lab / Personal Website URL"
              className="px-3 py-2 border border-slate-300 text-xs bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Education (one per line)
            </label>
            <textarea
              rows={3}
              value={educationText}
              onChange={(e) => setEducationText(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Research Interests (one per line)
            </label>
            <textarea
              rows={3}
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Specializations (one per line)
            </label>
            <textarea
              rows={3}
              value={specsText}
              onChange={(e) => setSpecsText(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Courses Taught (one per line)
            </label>
            <textarea
              rows={3}
              value={coursesText}
              onChange={(e) => setCoursesText(e.target.value)}
              placeholder="MT2001 Physical Metallurgy"
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Research Works & Publications with External Links & File URLs */}
      <div className="bg-white border border-slate-300 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h3 className="font-serif text-xl text-slate-900">
              Research Works, Publications & Attachments
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Attach DOIs, external journal/preprint links, or downloadable PDF/poster file URLs to each work.
            </p>
          </div>
          <button
            type="button"
            onClick={addPublication}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer self-start"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Research Work
          </button>
        </div>

        <div className="space-y-4">
          {publications.length === 0 ? (
            <p className="text-xs text-slate-500 italic py-4 text-center border border-dashed border-slate-200">
              No research works added yet. Click &ldquo;Add Research Work&rdquo; to attach papers, DOIs, or PDF links.
            </p>
          ) : (
            publications.map((pub, idx) => (
              <div
                key={idx}
                className="p-4 border border-slate-200 bg-slate-50/70 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono text-[10px] font-bold uppercase text-slate-500">
                    Research Work #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removePublication(idx)}
                    className="p-1 text-rose-700 hover:bg-rose-50 border border-rose-200 bg-white cursor-pointer"
                    title="Remove work"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    value={pub.title}
                    onChange={(e) =>
                      updatePublication(idx, { title: e.target.value })
                    }
                    placeholder="Paper / Research Work Title *"
                    className="sm:col-span-2 px-3 py-2 border border-slate-300 text-sm bg-white"
                  />
                  <input
                    value={pub.journal}
                    onChange={(e) =>
                      updatePublication(idx, { journal: e.target.value })
                    }
                    placeholder="Journal / Conference"
                    className="px-3 py-2 border border-slate-300 text-sm bg-white"
                  />
                  <input
                    type="number"
                    value={pub.year}
                    onChange={(e) =>
                      updatePublication(idx, {
                        year: Number(e.target.value) || new Date().getFullYear(),
                      })
                    }
                    placeholder="Year"
                    className="px-3 py-2 border border-slate-300 text-sm bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    value={pub.doi ?? ""}
                    onChange={(e) =>
                      updatePublication(idx, { doi: e.target.value })
                    }
                    placeholder="DOI (e.g. 10.1016/...)"
                    className="px-3 py-2 border border-slate-300 text-xs bg-white font-mono"
                  />
                  <div className="relative">
                    <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={pub.linkUrl ?? ""}
                      onChange={(e) =>
                        updatePublication(idx, { linkUrl: e.target.value })
                      }
                      placeholder="External URL (https://...)"
                      className="w-full pl-8 pr-3 py-2 border border-slate-300 text-xs bg-white"
                    />
                  </div>
                  <div className="relative">
                    <FileText className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={pub.fileUrl ?? ""}
                      onChange={(e) =>
                        updatePublication(idx, { fileUrl: e.target.value })
                      }
                      placeholder="PDF / Poster File URL"
                      className="w-full pl-8 pr-3 py-2 border border-slate-300 text-xs bg-white"
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-300 bg-white text-slate-800 text-xs font-bold uppercase tracking-wider hover:bg-slate-50 cursor-pointer"
        >
          <Eye className="w-4 h-4" />
          Preview
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </div>

      {/* Live Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/65 flex items-center justify-center p-4"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-100 border border-slate-300 w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="sticky top-0 z-10 bg-[#0F1B24] text-white px-5 py-3 flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-amber-300">
                Profile Preview ({isPublished ? "Published" : "Draft"})
              </span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-1 text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="bg-white border border-slate-300 overflow-hidden shadow-sm">
                <div className="h-36 sm:h-44 bg-[#0F1B24] relative">
                  {posterImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={posterImage}
                      alt="Cover banner preview"
                      className="w-full h-full object-cover opacity-80"
                    />
                  )}
                </div>
                <div className="p-6 flex flex-col sm:flex-row gap-5 sm:items-end -mt-14 relative">
                  <div className="w-28 h-36 bg-slate-200 border-4 border-white overflow-hidden shrink-0 shadow">
                    {image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image}
                        alt={name}
                        className="w-full h-full object-cover object-top"
                      />
                    )}
                  </div>
                  <div className="space-y-1 pb-1">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#B84315]">
                      FACULTY
                    </span>
                    <h3 className="font-serif text-2xl text-slate-900">{name}</h3>
                    <p className="text-sm text-slate-600">{designation}</p>
                    <p className="text-xs font-mono text-slate-500">
                      {email} {phone ? `· ${phone}` : ""}{" "}
                      {office ? `· ${office}` : ""}
                    </p>
                  </div>
                </div>
              </div>

              {interestsText.trim() && (
                <div className="bg-white border border-slate-300 p-5 space-y-2">
                  <h4 className="font-serif text-lg text-slate-900">
                    Research Interests
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {interestsText
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((item) => (
                        <span
                          key={item}
                          className="px-2.5 py-1 bg-slate-100 border border-slate-200 text-xs text-slate-800"
                        >
                          {item}
                        </span>
                      ))}
                  </div>
                </div>
              )}

              {publications.filter((p) => p.title.trim()).length > 0 && (
                <div className="bg-white border border-slate-300 p-5 space-y-3">
                  <h4 className="font-serif text-lg text-slate-900">
                    Selected Research Works & Publications
                  </h4>
                  <div className="divide-y divide-slate-200">
                    {publications
                      .filter((p) => p.title.trim())
                      .map((pub, idx) => (
                        <div key={idx} className="py-3 space-y-1.5">
                          <p className="font-semibold text-sm text-slate-900">
                            {pub.title}
                          </p>
                          <p className="text-xs text-slate-600">
                            <span className="italic">{pub.journal}</span> (
                            {pub.year}) {pub.doi ? `· DOI: ${pub.doi}` : ""}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {pub.linkUrl && (
                              <span className="px-2 py-0.5 bg-slate-100 border border-slate-300 text-[11px] font-semibold">
                                External Link
                              </span>
                            )}
                            {pub.fileUrl && (
                              <span className="px-2 py-0.5 bg-amber-50 border border-amber-300 text-[11px] font-semibold text-amber-900">
                                Paper / File PDF
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
