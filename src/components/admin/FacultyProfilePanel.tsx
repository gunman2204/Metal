"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Save, ExternalLink, Loader2 } from "lucide-react";
import { apiMutate } from "@/lib/api-client";
import { CloudinaryImageUpload } from "@/components/admin/CloudinaryImageUpload";

interface PublicationRow {
  title: string;
  journal: string;
  year: number;
  doi?: string;
}

export function FacultyProfilePanel() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchingLinkedin, setFetchingLinkedin] = useState(false);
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

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await apiMutate("/api/portal/profile", "POST", {
        name,
        designation,
        phone,
        office,
        image,
        posterImage,
        profileUrl,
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
      setMsg({ type: "ok", text: "Faculty profile updated & published." });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-10 bg-white border border-slate-200 text-center text-sm text-slate-500">
        Loading your faculty profile...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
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

      <div className="bg-white border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="font-serif text-xl text-slate-900">{name}</h2>
            <p className="text-xs font-mono text-slate-500">{email}</p>
          </div>
          {slug && (
            <Link
              href={`/people/${slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-xs font-semibold hover:bg-slate-50"
            >
              View Public Profile <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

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

        <div className="p-4 border border-slate-200 bg-slate-50/50 space-y-3">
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
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#0A66C2] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {fetchingLinkedin ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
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
              Courses & Labs (one per line)
            </label>
            <textarea
              rows={3}
              value={coursesText}
              onChange={(e) => setCoursesText(e.target.value)}
              placeholder="Courses taught"
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Faculty Profile"}
        </button>
      </div>
    </form>
  );
}
