import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  BookOpen,
  FlaskConical,
  GraduationCap,
  Users,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import {
  getFacultyMemberBySlug,
  getFacultyMembers,
} from "@/lib/cms";
import type { PublicScholarItem } from "@/types";
import { Button } from "@/components/ui/Button";
import { SocialLinksBar } from "@/components/people/SocialLinksBar";

export const revalidate = 60;

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  try {
    const members = await getFacultyMembers();
    return members.map((member) => ({
      slug: member.slug,
    }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const member = await getFacultyMemberBySlug(slug);
  if (!member) return { title: "Person Not Found" };

  return {
    title: `${member.name} - ${member.designation}`,
    description: `${member.name}, ${member.designation} at the Department of Metallurgical & Materials Engineering, IIT Kharagpur. Research interests: ${member.researchInterests.join(", ")}.`,
  };
}

export default async function FacultyProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const member = await getFacultyMemberBySlug(slug);

  if (!member) {
    notFound();
  }

  // Public website profiles are strictly decoupled from the internal Student table.
  const supervisedScholars: PublicScholarItem[] = [];

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pt-24 sm:pt-28 pb-20">
      {/* Profile Cover / Poster Banner */}
      <div className="relative h-48 sm:h-64 w-full bg-[#15212A] border-b border-token-subtle overflow-hidden">
        {member.posterImage ? (
          <>
            <Image
              src={member.posterImage}
              alt={`${member.name} research banner`}
              fill
              priority
              className="object-cover opacity-55"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#15212A] via-[#15212A]/45 to-transparent" />
          </>
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(125deg, #0f172a 0%, #1e293b 55%, #7c2d12 100%)",
            }}
          />
        )}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex items-center justify-between">
          <Link
            href="/people"
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-black/45 backdrop-blur-xs border border-white/20 text-xs font-bold uppercase tracking-wider text-white hover:bg-black/65 transition-colors focus-ring"
          >
            <ArrowLeft className="w-4 h-4" /> Back to People Directory
          </Link>
          <span className="hidden sm:inline-block font-mono text-[11px] uppercase tracking-[0.2em] text-white/80">
            IIT Kharagpur · MME Department
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20 relative z-20">
        {/* Profile Card Header */}
        <div className="bg-surface-elevated border border-token-subtle p-6 sm:p-10 shadow-md mb-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Portrait */}
            <div className="md:col-span-4 lg:col-span-3">
              <div className="relative aspect-[3/4] w-full bg-[#E5E9EB] overflow-hidden border border-token-subtle shadow-sm">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  priority
                  className="object-cover object-top"
                  sizes="(max-width: 768px) 100vw, 300px"
                />
              </div>
            </div>

            {/* Core Info */}
            <div className="md:col-span-8 lg:col-span-9 space-y-4">
              <div>
                <span className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-token-accent block mb-1">
                  {member.role.toUpperCase()} PROFILE
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-token-primary">
                  {member.name}
                </h1>
                <p className="font-sans text-base sm:text-lg text-token-muted mt-1 font-medium">
                  {member.designation}
                </p>
              </div>

              {/* Contact meta */}
              <div className="space-y-2 pt-2 border-t border-token-subtle text-sm text-token-secondary">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-token-accent shrink-0" />
                  <a
                    href={`mailto:${member.email}`}
                    className="hover:text-token-accent hover:underline"
                  >
                    {member.email}
                  </a>
                </div>
                {member.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-token-accent shrink-0" />
                    <span>{member.phone}</span>
                  </div>
                )}
                {member.office && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-token-accent shrink-0" />
                    <span>{member.office}</span>
                  </div>
                )}
              </div>

              {/* Academic & Social Handles */}
              <div className="pt-1">
                <SocialLinksBar socialLinks={member.socialLinks} />
              </div>

              {/* Research Tags */}
              <div className="pt-3">
                <span className="text-xs font-bold uppercase tracking-wider text-token-muted block mb-2">
                  Key Research Areas:
                </span>
                <div className="flex flex-wrap gap-2">
                  {member.researchInterests.map((interest, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-surface-sunken border border-token-subtle text-xs font-medium text-token-primary rounded-none"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Research Group & Ph.D. Scholars under this Faculty */}
        {supervisedScholars.length > 0 && (
          <section className="mb-12 bg-surface-elevated border border-token-subtle p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-3 border-b border-token-subtle">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-token-accent" />
                <h2 className="font-serif text-2xl font-normal text-token-primary">
                  Research Scholars & Group Members ({supervisedScholars.length})
                </h2>
              </div>
              <span className="font-mono text-xs uppercase tracking-wider text-token-muted">
                Doctoral Supervision
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {supervisedScholars.map((scholar) => (
                <div
                  key={scholar.id}
                  className="border border-token-subtle bg-surface-base p-4 flex flex-col justify-between gap-4 hover:border-token-accent transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="relative w-14 h-16 bg-[#E5E9EB] border border-token-subtle overflow-hidden shrink-0">
                        <Image
                          src={scholar.image}
                          alt={scholar.name}
                          fill
                          className="object-cover object-top"
                          sizes="56px"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-token-accent block">
                          Ph.D. · Batch {scholar.batchYear}
                          {scholar.fellowshipType
                            ? ` · ${scholar.fellowshipType}`
                            : ""}
                        </span>
                        <Link
                          href={`/people/scholars/${scholar.id}`}
                          className="font-serif text-lg text-token-primary hover:text-token-accent hover:underline block truncate"
                        >
                          {scholar.name}
                        </Link>
                        <p className="text-xs text-token-muted truncate">
                          {scholar.email}
                        </p>
                      </div>
                    </div>

                    {scholar.researchTopic && (
                      <p className="text-xs text-token-secondary leading-relaxed line-clamp-2">
                        <span className="font-semibold text-token-primary">
                          Topic:
                        </span>{" "}
                        {scholar.researchTopic}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-token-subtle flex items-center justify-between gap-2">
                    <SocialLinksBar
                      socialLinks={scholar.socialLinks}
                      compact={true}
                    />
                    <Link
                      href={`/people/scholars/${scholar.id}`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-token-accent hover:underline ml-auto shrink-0"
                    >
                      Profile <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Detailed Sections: Education, Publications, Courses */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column (8 cols): Publications & Courses */}
          <div className="lg:col-span-8 space-y-8">
            {member.selectedPublications && member.selectedPublications.length > 0 && (
              <div className="bg-surface-elevated border border-token-subtle p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-2 mb-6">
                  <BookOpen className="w-5 h-5 text-token-accent" />
                  <h2 className="font-serif text-2xl font-normal text-token-primary">
                    Selected Publications
                  </h2>
                </div>
                <div className="divide-y divide-slate-200">
                  {member.selectedPublications.map((pub, idx) => (
                    <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-2">
                      <p className="font-sans text-sm sm:text-base font-semibold text-token-primary">
                        {pub.title}
                      </p>
                      <p className="font-sans text-xs sm:text-sm text-token-muted">
                        <span className="italic">{pub.journal}</span> ({pub.year})
                        {pub.doi && (
                          <span className="ml-2 font-mono">DOI: {pub.doi}</span>
                        )}
                      </p>
                      {(pub.linkUrl || pub.fileUrl || pub.doi) && (
                        <div className="flex flex-wrap gap-2 pt-0.5">
                          {pub.linkUrl && (
                            <a
                              href={pub.linkUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[11px] font-semibold text-slate-800 transition-colors"
                            >
                              External Link <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {pub.fileUrl && (
                            <a
                              href={pub.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-[11px] font-semibold text-amber-900 transition-colors"
                            >
                              Paper / File PDF <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {!pub.linkUrl && pub.doi && (
                            <a
                              href={
                                pub.doi.startsWith("http")
                                  ? pub.doi
                                  : `https://doi.org/${pub.doi}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[11px] font-semibold text-slate-800 transition-colors"
                            >
                              Open DOI <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {member.coursesTaught && member.coursesTaught.length > 0 && (
              <div className="bg-surface-elevated border border-token-subtle p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-2 mb-6">
                  <GraduationCap className="w-5 h-5 text-token-accent" />
                  <h2 className="font-serif text-2xl font-normal text-token-primary">
                    Courses Taught
                  </h2>
                </div>
                <ul className="space-y-2.5">
                  {member.coursesTaught.map((course, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2 text-sm text-token-secondary"
                    >
                      <span className="w-1.5 h-1.5 bg-[var(--color-brand-copper)] rounded-none shrink-0" />
                      {course}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Column (4 cols): Education & Associated Laboratories */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-surface-elevated border border-token-subtle p-6 sm:p-8 shadow-sm">
              <h2 className="font-serif text-xl font-normal text-token-primary mb-4">
                Education & Background
              </h2>
              <ul className="space-y-3">
                {member.education.map((edu, idx) => (
                  <li
                    key={idx}
                    className="text-xs sm:text-sm text-token-secondary font-sans leading-relaxed border-l-2 border-[var(--color-brand-copper)] pl-3"
                  >
                    {edu}
                  </li>
                ))}
              </ul>
            </div>

            {member.laboratories && member.laboratories.length > 0 && (
              <div className="bg-surface-elevated border border-token-subtle p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <FlaskConical className="w-4 h-4 text-token-accent" />
                  <h2 className="font-serif text-xl font-normal text-token-primary">
                    Associated Labs
                  </h2>
                </div>
                <ul className="space-y-2">
                  {member.laboratories.map((lab, idx) => (
                    <li key={idx} className="text-xs sm:text-sm text-token-secondary">
                      <Link
                        href="/facilities"
                        className="hover:text-token-accent hover:underline"
                      >
                        {lab} →
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="p-6 bg-surface-sunken border border-token-subtle space-y-3 text-center">
              <p className="text-xs text-token-muted">
                Interested in prospective graduate research or industrial sponsorship?
              </p>
              <Button
                href={`mailto:${member.email}`}
                variant="primary"
                size="sm"
                className="w-full"
              >
                Contact via Email
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
