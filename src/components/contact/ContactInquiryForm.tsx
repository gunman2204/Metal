"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

interface InquirySubmitResponse {
  ok: boolean;
  error?: string;
  inquiry?: {
    id: string;
    subject: string;
    category: string;
    createdAt: string;
  };
}

const CATEGORIES = [
  "General Inquiry",
  "Academic & Admissions",
  "Research Collaboration",
  "Facility / CRF Booking",
  "Alumni & Events",
];

export function ContactInquiryForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<InquirySubmitResponse["inquiry"] | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSubmitted(null);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, category, subject, message }),
      });

      const data = (await res.json()) as InquirySubmitResponse;
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to submit inquiry. Please try again.");
        return;
      }

      setSubmitted(data.inquiry ?? null);
      setName("");
      setEmail("");
      setCategory(CATEGORIES[0]);
      setSubject("");
      setMessage("");
    } catch {
      setError("Network error while submitting inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-surface-elevated border border-token-subtle p-8 sm:p-10 shadow-sm space-y-6">
      <div>
        <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-2">
          ONLINE INQUIRY
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl font-normal text-token-primary">
          Send a Message to the Department
        </h2>
        <p className="font-sans text-sm text-token-muted mt-2">
          Submit academic, admissions, facility booking, or research collaboration inquiries directly to our departmental office.
        </p>
      </div>

      {submitted && (
        <div className="p-4 border border-emerald-500/30 bg-emerald-500/10 text-sm text-token-primary flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">
              Inquiry recorded (Ref: {submitted.id.slice(-8).toUpperCase()})
            </p>
            <p className="text-xs text-token-secondary mt-0.5">
              Your {submitted.category.toLowerCase()} regarding &ldquo;{submitted.subject}&rdquo; has been saved for departmental review.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 border border-red-500/30 bg-red-500/10 text-sm text-red-700 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="inquiry-name"
              className="block font-sans text-xs font-bold uppercase tracking-wider text-token-secondary"
            >
              Full Name
            </label>
            <input
              id="inquiry-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dr. A. K. Sharma"
              className="w-full px-3.5 py-2.5 bg-surface-base border border-token-subtle text-sm text-token-primary focus:outline-none focus:border-token-accent"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="inquiry-email"
              className="block font-sans text-xs font-bold uppercase tracking-wider text-token-secondary"
            >
              Email Address
            </label>
            <input
              id="inquiry-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@institute.edu"
              className="w-full px-3.5 py-2.5 bg-surface-base border border-token-subtle text-sm text-token-primary focus:outline-none focus:border-token-accent"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="inquiry-category"
              className="block font-sans text-xs font-bold uppercase tracking-wider text-token-secondary"
            >
              Category
            </label>
            <select
              id="inquiry-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-surface-base border border-token-subtle text-sm text-token-primary focus:outline-none focus:border-token-accent"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="inquiry-subject"
            className="block font-sans text-xs font-bold uppercase tracking-wider text-token-secondary"
          >
            Subject
          </label>
          <input
            id="inquiry-subject"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Research collaboration / PhD admission / FEG-TEM booking"
            className="w-full px-3.5 py-2.5 bg-surface-base border border-token-subtle text-sm text-token-primary focus:outline-none focus:border-token-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="inquiry-message"
            className="block font-sans text-xs font-bold uppercase tracking-wider text-token-secondary"
          >
            Message
          </label>
          <textarea
            id="inquiry-message"
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your inquiry..."
            className="w-full px-3.5 py-2.5 bg-surface-base border border-token-subtle text-sm text-token-primary focus:outline-none focus:border-token-accent resize-y"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#15212A] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#1e2f3c] disabled:opacity-60 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
          {submitting ? "Submitting..." : "Submit Inquiry"}
        </button>
      </form>
    </div>
  );
}
