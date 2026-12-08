import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone, MapPin, BookOpen, FlaskConical, GraduationCap } from "lucide-react";
import { getFacultyMemberBySlug, getFacultyMembers } from "@/lib/cms";
import { Button } from "@/components/ui/Button";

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

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pt-28 sm:pt-36 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/people"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-token-accent hover:underline focus-ring"
          >
            <ArrowLeft className="w-4 h-4" /> Back to People Directory
          </Link>
        </div>

        {/* Profile Card Header */}
        <div className="bg-surface-elevated border border-token-subtle p-6 sm:p-10 shadow-sm mb-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Portrait */}
            <div className="md:col-span-4 lg:col-span-3">
              <div className="relative aspect-[3/4] w-full bg-[#E5E9EB] overflow-hidden border border-token-subtle">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  priority
                  className="object-cover"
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
                  <a href={`mailto:${member.email}`} className="hover:text-token-accent hover:underline">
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

        {/* Detailed Sections: Education, Publications, Courses */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column (8 cols): Publications & Labs */}
          <div className="lg:col-span-8 space-y-8">
            {/* Selected Publications */}
            {member.selectedPublications && member.selectedPublications.length > 0 && (
              <div className="bg-surface-elevated border border-token-subtle p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-2 mb-6">
                  <BookOpen className="w-5 h-5 text-token-accent" />
                  <h2 className="font-serif text-2xl font-normal text-token-primary">
                    Selected Publications
                  </h2>
                </div>
                <div className="divide-y divide-token-subtle">
                  {member.selectedPublications.map((pub, idx) => (
                    <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-1">
                      <p className="font-sans text-sm sm:text-base font-semibold text-token-primary">
                        {pub.title}
                      </p>
                      <p className="font-sans text-xs sm:text-sm text-token-muted">
                        <span className="italic">{pub.journal}</span> ({pub.year})
                        {pub.doi && <span className="ml-2 font-mono">DOI: {pub.doi}</span>}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Courses Taught */}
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
                    <li key={idx} className="flex items-center gap-2 text-sm text-token-secondary">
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
            {/* Education */}
            <div className="bg-surface-elevated border border-token-subtle p-6 sm:p-8 shadow-sm">
              <h2 className="font-serif text-xl font-normal text-token-primary mb-4">
                Education & Background
              </h2>
              <ul className="space-y-3">
                {member.education.map((edu, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-token-secondary font-sans leading-relaxed border-l-2 border-[var(--color-brand-copper)] pl-3">
                    {edu}
                  </li>
                ))}
              </ul>
            </div>

            {/* Associated Labs */}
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
                      <Link href="/facilities" className="hover:text-token-accent hover:underline">
                        {lab} →
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Contact Action */}
            <div className="p-6 bg-surface-sunken border border-token-subtle space-y-3 text-center">
              <p className="text-xs text-token-muted">
                Interested in prospective graduate research or industrial sponsorship?
              </p>
              <Button href={`mailto:${member.email}`} variant="primary" size="sm" className="w-full">
                Contact via Email
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

