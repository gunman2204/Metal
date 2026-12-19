import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, GraduationCap, Award, BookOpen, UserCheck } from "lucide-react";
import { getPublicScholarById, getPublicScholars } from "@/lib/cms";
import { SocialLinksBar } from "@/components/people/SocialLinksBar";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  try {
    const scholars = await getPublicScholars();
    return scholars.map((s) => ({ id: s.id }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const scholar = await getPublicScholarById(id);
  if (!scholar) return { title: "Research Scholar Not Found" };

  return {
    title: `${scholar.name} | Ph.D. Research Scholar`,
    description: `${scholar.name}, Ph.D. Research Scholar at IIT Kharagpur MME${scholar.researchTopic ? ` — ${scholar.researchTopic}` : ""}.`,
  };
}

export default async function PublicScholarProfilePage({ params }: PageProps) {
  const { id } = await params;
  const scholar = await getPublicScholarById(id);

  if (!scholar) {
    notFound();
  }

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pt-24 sm:pt-28 pb-20">
      {/* Scholar Poster / Cover Banner */}
      <div className="relative h-48 sm:h-64 w-full bg-[#15212A] border-b border-token-subtle overflow-hidden">
        {scholar.posterImage ? (
          <>
            <Image
              src={scholar.posterImage}
              alt={`${scholar.name} cover poster`}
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
                "linear-gradient(125deg, #0f172a 0%, #1e293b 60%, #92400e 100%)",
            }}
          />
        )}
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex items-center justify-between">
          <Link
            href={
              scholar.supervisorSlug
                ? `/people/${scholar.supervisorSlug}`
                : "/people"
            }
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-black/45 backdrop-blur-xs border border-white/20 text-xs font-bold uppercase tracking-wider text-white hover:bg-black/65 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {scholar.supervisorName
              ? `Back to ${scholar.supervisorName}`
              : "Back to People Directory"}
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20 relative z-20 space-y-8">
        <div className="bg-surface-elevated border border-token-subtle p-6 sm:p-10 shadow-md">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-4 lg:col-span-3">
              <div className="relative aspect-[3/4] w-full bg-[#E5E9EB] overflow-hidden border border-token-subtle shadow-sm">
                <Image
                  src={scholar.image}
                  alt={scholar.name}
                  fill
                  priority
                  className="object-cover object-top"
                  sizes="(max-width: 768px) 100vw, 280px"
                />
              </div>
            </div>

            <div className="md:col-span-8 lg:col-span-9 space-y-4">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-token-accent block mb-1">
                  PH.D. RESEARCH SCHOLAR · BATCH {scholar.batchYear}
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl font-normal text-token-primary">
                  {scholar.name}
                </h1>
                <p className="font-mono text-xs text-token-muted mt-1">
                  Roll No: {scholar.rollNumber} · Status: {scholar.academicStatus}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-token-subtle text-sm text-token-secondary">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-token-accent shrink-0" />
                  <a
                    href={`mailto:${scholar.email}`}
                    className="hover:text-token-accent hover:underline"
                  >
                    {scholar.email}
                  </a>
                </div>
                {scholar.supervisorName && scholar.supervisorSlug && (
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-token-accent shrink-0" />
                    <span>
                      Supervisor:{" "}
                      <Link
                        href={`/people/${scholar.supervisorSlug}`}
                        className="font-semibold text-token-primary hover:text-token-accent hover:underline"
                      >
                        {scholar.supervisorName}
                      </Link>
                      {scholar.coSupervisorName
                        ? ` · Co-Supervisor: ${scholar.coSupervisorName}`
                        : ""}
                    </span>
                  </div>
                )}
                {scholar.fellowshipType && (
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-token-accent shrink-0" />
                    <span>Fellowship: {scholar.fellowshipType}</span>
                  </div>
                )}
              </div>

              <div className="pt-1">
                <SocialLinksBar socialLinks={scholar.socialLinks} />
              </div>

              {scholar.skillsOrInterests.length > 0 && (
                <div className="pt-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-token-muted block mb-2">
                    Skills & Research Focus
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {scholar.skillsOrInterests.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-surface-sunken border border-token-subtle text-xs font-medium text-token-primary"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {(scholar.researchTopic || scholar.thesisTitle || scholar.bio) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(scholar.researchTopic || scholar.thesisTitle) && (
              <div className="bg-surface-elevated border border-token-subtle p-6 sm:p-8 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-token-accent" />
                  <h2 className="font-serif text-xl text-token-primary">
                    Doctoral Research Focus
                  </h2>
                </div>
                {scholar.researchTopic && (
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-token-muted block">
                      Research Area
                    </span>
                    <p className="text-sm text-token-primary mt-0.5 leading-relaxed">
                      {scholar.researchTopic}
                    </p>
                  </div>
                )}
                {scholar.thesisTitle && (
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-token-muted block">
                      Working Thesis Title
                    </span>
                    <p className="text-sm text-token-secondary italic mt-0.5 leading-relaxed">
                      {scholar.thesisTitle}
                    </p>
                  </div>
                )}
              </div>
            )}

            {scholar.bio && (
              <div className="bg-surface-elevated border border-token-subtle p-6 sm:p-8 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-token-accent" />
                  <h2 className="font-serif text-xl text-token-primary">
                    Academic Biography
                  </h2>
                </div>
                <p className="text-sm text-token-secondary leading-relaxed">
                  {scholar.bio}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
