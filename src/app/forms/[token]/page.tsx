"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  Upload,
  AlertCircle,
  ImageIcon,
  ArrowLeft,
} from "lucide-react";
import type { StudentProgramType } from "@/types";

interface PublicFormConfig {
  token: string;
  title: string;
  description?: string;
  issuedByRole: "ADMIN" | "FACULTY";
  issuedByFaculty?: {
    id: string;
    name: string;
    designation: string;
    slug: string;
  } | null;
  allowedPrograms: StudentProgramType[];
  defaultBatchYear?: string;
  requireKgpEmail: boolean;
}

const PROGRAM_OPTIONS: Array<{ value: StudentProgramType; label: string }> = [
  { value: "UG", label: "UG (4-Year B.Tech)" },
  { value: "PG", label: "PG (2-Year M.Tech / M.Sc)" },
  { value: "FIVE_YEAR", label: "5-Year Integrated" },
  { value: "DUAL_DEGREE", label: "Dual Degree (B.Tech + M.Tech)" },
  { value: "PHD_SCHOLAR", label: "Ph.D. Research Scholar" },
];

export default function StudentIntakeFormPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token ?? "";

  const [formConfig, setFormConfig] = useState<PublicFormConfig | null>(null);
  const [facultyList, setFacultyList] = useState<
    Array<{ id: string; name: string; designation: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [rollNumber, setRollNumber] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [personalEmail, setPersonalEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [programType, setProgramType] = useState<StudentProgramType>("PHD_SCHOLAR");
  const [batchYear, setBatchYear] = useState(String(new Date().getFullYear()));
  const [joiningDate, setJoiningDate] = useState("");
  const [expectedGraduationYear, setExpectedGraduationYear] = useState("");
  const [hallOfResidence, setHallOfResidence] = useState("");
  const [fellowshipType, setFellowshipType] = useState("");
  const [cgpa, setCgpa] = useState("");
  const [supervisorId, setSupervisorId] = useState("");
  const [researchTopic, setResearchTopic] = useState("");
  const [thesisTitle, setThesisTitle] = useState("");
  const [bio, setBio] = useState("");
  const [skillsText, setSkillsText] = useState("");

  const [linkedinId, setLinkedinId] = useState("");
  const [googleScholar, setGoogleScholar] = useState("");
  const [orcid, setOrcid] = useState("");
  const [researchGate, setResearchGate] = useState("");
  const [github, setGithub] = useState("");
  const [twitter, setTwitter] = useState("");
  const [website, setWebsite] = useState("");

  const [image, setImage] = useState("");
  const [posterImage, setPosterImage] = useState("");
  const [uploadingKind, setUploadingKind] = useState<"portrait" | "poster" | null>(
    null
  );
  const [fetchingLinkedin, setFetchingLinkedin] = useState(false);
  const [photoMsg, setPhotoMsg] = useState<{
    type: "ok" | "warn";
    text: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const portraitInputRef = useRef<HTMLInputElement>(null);
  const posterInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadForm() {
      if (!token) return;
      setLoading(true);
      try {
        const res = await fetch(`/api/forms/${encodeURIComponent(token)}`);
        const data = (await res.json()) as {
          ok: boolean;
          error?: string;
          form?: PublicFormConfig;
          facultyList?: Array<{ id: string; name: string; designation: string }>;
        };
        if (!res.ok || !data.ok || !data.form) {
          setLoadError(data.error || "Unable to open this form.");
          return;
        }
        setFormConfig(data.form);
        setFacultyList(data.facultyList ?? []);
        if (data.form.allowedPrograms.length > 0) {
          setProgramType(data.form.allowedPrograms[0]);
        }
        if (data.form.defaultBatchYear) {
          setBatchYear(data.form.defaultBatchYear);
        }
        if (data.form.issuedByFaculty?.id) {
          setSupervisorId(data.form.issuedByFaculty.id);
        }
      } catch {
        setLoadError("Network error loading intake form.");
      } finally {
        setLoading(false);
      }
    }
    void loadForm();
  }, [token]);

  async function handleFileUpload(file: File, kind: "portrait" | "poster") {
    if (!file.type.startsWith("image/")) {
      setPhotoMsg({ type: "warn", text: "Please choose a valid image file." });
      return;
    }
    setUploadingKind(kind);
    setPhotoMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", kind);
      const res = await fetch(`/api/forms/${encodeURIComponent(token)}/upload`, {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as {
        ok: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.url) {
        setPhotoMsg({ type: "warn", text: data.error || "Photo upload failed." });
        return;
      }
      if (kind === "portrait") {
        setImage(data.url);
      } else {
        setPosterImage(data.url);
      }
      setPhotoMsg({
        type: "ok",
        text: `${kind === "portrait" ? "Portrait" : "Poster"} uploaded and saved locally.`,
      });
    } catch {
      setPhotoMsg({ type: "warn", text: "Network error uploading photo." });
    } finally {
      setUploadingKind(null);
    }
  }

  async function handleFetchLinkedInPhoto() {
    if (!linkedinId.trim()) {
      setPhotoMsg({
        type: "warn",
        text: "Enter your LinkedIn profile username or URL first.",
      });
      return;
    }
    setFetchingLinkedin(true);
    setPhotoMsg(null);
    try {
      const res = await fetch("/api/media/fetch-linkedin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          linkedinId: linkedinId.trim(),
          folder: "students",
          formToken: token,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        url?: string;
        linkedinId?: string;
        message?: string;
      };
      if (data.linkedinId) {
        setLinkedinId(data.linkedinId);
      }
      if (data.ok && data.url) {
        setImage(data.url);
        setPhotoMsg({
          type: "ok",
          text: "LinkedIn portrait fetched and cached on the department server.",
        });
      } else {
        setPhotoMsg({
          type: "warn",
          text:
            data.message ||
            "LinkedIn blocked automated lookup. Please upload a photo from your device.",
        });
      }
    } catch {
      setPhotoMsg({
        type: "warn",
        text: "Unable to reach LinkedIn lookup. Upload a local photo instead.",
      });
    } finally {
      setFetchingLinkedin(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch(
        `/api/forms/${encodeURIComponent(token)}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rollNumber,
            name,
            email,
            personalEmail,
            phone,
            programType,
            batchYear,
            joiningDate,
            expectedGraduationYear,
            hallOfResidence,
            fellowshipType,
            cgpa,
            supervisorId: supervisorId || undefined,
            researchTopic,
            thesisTitle,
            bio,
            skillsOrInterests: skillsText
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            image: image || "/media/people-overview.jpg",
            posterImage: posterImage || undefined,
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
          }),
        }
      );
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setSubmitError(data.error || "Failed to submit form.");
        return;
      }
      setSubmittedMsg(data.message || "Submitted successfully.");
    } catch {
      setSubmitError("Network error submitting your details.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 pt-32 pb-20 flex items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading student intake form...
        </div>
      </main>
    );
  }

  if (loadError || !formConfig) {
    return (
      <main className="min-h-screen bg-slate-50 pt-32 pb-20 px-4">
        <div className="max-w-lg mx-auto bg-white border border-slate-200 p-8 text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-amber-600 mx-auto" />
          <h1 className="font-serif text-2xl text-slate-900">Form Unavailable</h1>
          <p className="text-sm text-slate-600">{loadError}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Return Home
          </Link>
        </div>
      </main>
    );
  }

  if (submittedMsg) {
    return (
      <main className="min-h-screen bg-slate-50 pt-32 pb-20 px-4">
        <div className="max-w-xl mx-auto bg-white border border-emerald-200 p-8 text-center space-y-4 shadow-sm">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h1 className="font-serif text-2xl text-slate-900">
            Submission Recorded
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">{submittedMsg}</p>
          <div className="pt-2 flex justify-center gap-4">
            <Link
              href="/people"
              className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold uppercase tracking-wider"
            >
              View People Directory
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const permittedOptions =
    formConfig.allowedPrograms.length > 0
      ? PROGRAM_OPTIONS.filter((o) =>
          formConfig.allowedPrograms.includes(o.value)
        )
      : PROGRAM_OPTIONS;

  return (
    <main className="min-h-screen bg-slate-50 pt-28 sm:pt-32 pb-20 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-amber-700 block mb-2">
            IIT KHARAGPUR · MME DEPARTMENT INTAKE
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl text-slate-900">
            {formConfig.title}
          </h1>
          {formConfig.description && (
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {formConfig.description}
            </p>
          )}
          {formConfig.issuedByFaculty && (
            <p className="mt-3 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 px-3 py-2 inline-block">
              Supervisor / Group: <strong>{formConfig.issuedByFaculty.name}</strong> (
              {formConfig.issuedByFaculty.designation})
            </p>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
        >
          {submitError && (
            <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700">
              {submitError}
            </div>
          )}

          {/* Core Identity */}
          <div className="space-y-4">
            <h2 className="font-serif text-lg text-slate-900 border-b border-slate-100 pb-2">
              Student Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Roll Number *
                </label>
                <input
                  required
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  placeholder="e.g. 23MT91R01"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  IIT KGP Email {formConfig.requireKgpEmail ? "*" : ""}
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@kgpian.iitkgp.ac.in"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Personal Email (Optional)
                </label>
                <input
                  type="email"
                  value={personalEmail}
                  onChange={(e) => setPersonalEmail(e.target.value)}
                  placeholder="personal@example.com"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 ..."
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Program Category *
                </label>
                <select
                  value={programType}
                  onChange={(e) =>
                    setProgramType(e.target.value as StudentProgramType)
                  }
                  className="w-full px-3 py-2 border border-slate-300 text-sm bg-white"
                >
                  {permittedOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Batch / Admission Year *
                </label>
                <input
                  required
                  value={batchYear}
                  onChange={(e) => setBatchYear(e.target.value)}
                  placeholder="2024"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Hall of Residence
                </label>
                <input
                  value={hallOfResidence}
                  onChange={(e) => setHallOfResidence(e.target.value)}
                  placeholder="e.g. Nehru Hall / SN/IG Hall"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Joining Date / Month
                </label>
                <input
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  placeholder="e.g. July 2024"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Expected Graduation Year
                </label>
                <input
                  value={expectedGraduationYear}
                  onChange={(e) => setExpectedGraduationYear(e.target.value)}
                  placeholder="e.g. 2028"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Fellowship / Funding (Ph.D. / PG)
                </label>
                <input
                  value={fellowshipType}
                  onChange={(e) => setFellowshipType(e.target.value)}
                  placeholder="e.g. PMRF / Institute / CSIR / Self"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Current CGPA (Private · Internal Record Only)
                </label>
                <input
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  placeholder="e.g. 8.92"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
            </div>

            {!formConfig.issuedByFaculty && facultyList.length > 0 && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Faculty Advisor / Supervisor
                </label>
                <select
                  value={supervisorId}
                  onChange={(e) => setSupervisorId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 text-sm bg-white"
                >
                  <option value="">-- Select Faculty Advisor (Optional) --</option>
                  {facultyList.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.designation})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Research Area / Topic
              </label>
              <input
                value={researchTopic}
                onChange={(e) => setResearchTopic(e.target.value)}
                placeholder="e.g. High Entropy Alloys & Hydrogen Embrittlement"
                className="w-full px-3 py-2 border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Thesis / Project Title (Optional)
              </label>
              <input
                value={thesisTitle}
                onChange={(e) => setThesisTitle(e.target.value)}
                placeholder="Working thesis or BTP/MTP title"
                className="w-full px-3 py-2 border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Key Skills / Interests (comma separated)
              </label>
              <input
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="SEM, EBSD, Phase Transformations, DFT"
                className="w-full px-3 py-2 border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Short Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Brief academic background and research focus..."
                className="w-full px-3 py-2 border border-slate-300 text-sm"
              />
            </div>
          </div>

          {/* Photo & Poster Section */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <h2 className="font-serif text-lg text-slate-900">
              Profile Photo & Cover Poster
            </h2>
            <p className="text-xs text-slate-500">
              Upload a photo directly to our server or provide your LinkedIn ID to
              fetch your portrait automatically.
              {programType !== "PHD_SCHOLAR" &&
                " Note: Only approved Ph.D. Research Scholars are shown publicly; UG/PG/5-Year/Dual Degree data stays strictly internal."}
            </p>

            {photoMsg && (
              <div
                className={`p-3 text-xs border ${
                  photoMsg.type === "ok"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-amber-50 border-amber-200 text-amber-800"
                }`}
              >
                {photoMsg.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 border border-slate-200 bg-slate-50/50 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                  Portrait Photo
                </span>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-20 bg-slate-200 border border-slate-300 flex items-center justify-center overflow-hidden shrink-0">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image}
                        alt="Portrait preview"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="space-y-2 flex-1">
                    <input
                      ref={portraitInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleFileUpload(f, "portrait");
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => portraitInputRef.current?.click()}
                      disabled={uploadingKind === "portrait"}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-100 cursor-pointer"
                    >
                      {uploadingKind === "portrait" ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      Upload Local Photo
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4 border border-slate-200 bg-slate-50/50 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                  Profile Poster / Banner Photo (Optional)
                </span>
                <div className="flex items-center gap-3">
                  <div className="w-24 h-14 bg-slate-200 border border-slate-300 flex items-center justify-center overflow-hidden shrink-0">
                    {posterImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={posterImage}
                        alt="Poster preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <input
                      ref={posterInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleFileUpload(f, "poster");
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => posterInputRef.current?.click()}
                      disabled={uploadingKind === "poster"}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-100 cursor-pointer"
                    >
                      {uploadingKind === "poster" ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      Upload Poster
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Social Handles + LinkedIn Photo Fetch */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <h2 className="font-serif text-lg text-slate-900">
              Social Media & Academic Handles
            </h2>
            <div className="flex flex-col sm:flex-row gap-2 items-end">
              <div className="flex-1 w-full">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  LinkedIn ID or URL
                </label>
                <input
                  value={linkedinId}
                  onChange={(e) => setLinkedinId(e.target.value)}
                  placeholder="username or https://linkedin.com/in/username"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <button
                type="button"
                disabled={fetchingLinkedin}
                onClick={() => void handleFetchLinkedInPhoto()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A66C2] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer shrink-0"
              >
                {fetchingLinkedin ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                )}
                Fetch Photo from LinkedIn
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Google Scholar URL
                </label>
                <input
                  value={googleScholar}
                  onChange={(e) => setGoogleScholar(e.target.value)}
                  placeholder="https://scholar.google.com/..."
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  ORCID ID or URL
                </label>
                <input
                  value={orcid}
                  onChange={(e) => setOrcid(e.target.value)}
                  placeholder="0000-0000-0000-0000"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  GitHub Username / URL
                </label>
                <input
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  placeholder="username"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  ResearchGate URL
                </label>
                <input
                  value={researchGate}
                  onChange={(e) => setResearchGate(e.target.value)}
                  placeholder="https://www.researchgate.net/profile/..."
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  X / Twitter Handle
                </label>
                <input
                  value={twitter}
                  onChange={(e) => setTwitter(e.target.value)}
                  placeholder="@handle"
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Personal Website / Portfolio
                </label>
                <input
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Submitting..." : "Submit Details"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
