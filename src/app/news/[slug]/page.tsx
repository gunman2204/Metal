import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNewsItemBySlug, getNewsItems } from "@/lib/cms";
import { Calendar, User, MapPin, ArrowLeft, Tag } from "lucide-react";

export const revalidate = 60;
import { Button } from "@/components/ui/Button";

interface NewsArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  try {
    const items = await getNewsItems();
    return items.map((item) => ({
      slug: item.slug,
    }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: NewsArticlePageProps) {
  const { slug } = await params;
  const item = await getNewsItemBySlug(slug);

  if (!item) {
    return {
      title: "Article Not Found | IIT Kharagpur MME",
    };
  }

  return {
    title: `${item.title} | IIT Kharagpur MME`,
    description: item.summary,
  };
}

export default async function NewsArticlePage({ params }: NewsArticlePageProps) {
  const { slug } = await params;
  const [item, allNews] = await Promise.all([
    getNewsItemBySlug(slug),
    getNewsItems(),
  ]);

  if (!item) {
    notFound();
  }

  // Related articles (excluding current)
  const relatedItems = allNews.filter((n) => n.slug !== slug).slice(0, 3);

  const getBadgeClass = (type: string) => {
    switch (type) {
      case "NEWS":
        return "bg-[var(--color-brand-copper)] text-white";
      case "EVENT":
        return "bg-[#15212A] text-white";
      case "ACHIEVEMENT":
        return "bg-[var(--color-brand-amber)] text-[#0B141B]";
      default:
        return "bg-surface-sunken text-token-primary";
    }
  };

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pt-28 sm:pt-36 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation Breadcrumb / Back Link */}
        <div className="mb-8">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-token-muted hover:text-token-accent transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Announcements & Seminars</span>
          </Link>
        </div>

        {/* Article Header Card */}
        <article className="bg-surface-elevated border border-token-subtle p-6 sm:p-10 shadow-sm space-y-6">
          {/* Metadata Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-token-subtle pb-6">
            <div className="flex items-center gap-3">
              <span
                className={`font-sans text-[11px] font-bold uppercase tracking-[0.16em] px-3 py-1 ${getBadgeClass(
                  item.type
                )}`}
              >
                {item.type}
              </span>
              <span className="flex items-center gap-1.5 text-xs font-mono text-token-muted">
                <Calendar className="w-3.5 h-3.5 text-token-accent" />
                {item.date}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-token-muted">
              <Tag className="w-3.5 h-3.5 text-token-accent" />
              <span>IIT KHARAGPUR · MME</span>
            </div>
          </div>

          {/* Article Title */}
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-token-primary leading-[1.18]">
            {item.title}
          </h1>

          {item.coverImage && (
            <div className="relative aspect-[16/9] w-full overflow-hidden border border-token-subtle bg-surface-sunken">
              <Image
                src={item.coverImage}
                alt={item.title}
                fill
                className="object-cover"
                sizes="(max-width: 896px) 100vw, 896px"
              />
            </div>
          )}

          {/* Author/Speaker & Location Meta */}
          {(item.speakerOrAuthor || item.location) && (
            <div className="flex flex-wrap items-center gap-6 pt-2 pb-2 text-sm text-token-secondary border-b border-token-subtle">
              {item.speakerOrAuthor && (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-token-accent shrink-0" />
                  <span className="font-semibold text-token-primary">
                    {item.speakerOrAuthor}
                  </span>
                </div>
              )}
              {item.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-token-accent shrink-0" />
                  <span className="text-token-muted">{item.location}</span>
                </div>
              )}
            </div>
          )}

          {/* Lead Summary Callout */}
          <div className="p-5 bg-surface-sunken border-l-4 border-l-[var(--color-brand-copper)] text-token-primary text-base sm:text-lg font-light leading-relaxed">
            {item.summary}
          </div>

          {/* Full Article Body Paragraphs */}
          <div className="pt-4 space-y-5 text-token-secondary text-base sm:text-lg font-sans leading-relaxed">
            {item.content && item.content.length > 0 ? (
              item.content.map((para, idx) => <p key={idx}>{para}</p>)
            ) : (
              <p>{item.summary}</p>
            )}
          </div>

          {/* Article Footer & Return Action */}
          <div className="pt-8 mt-8 border-t border-token-subtle flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="font-mono text-xs text-token-muted uppercase tracking-widest">
              OFFICIAL BULLETIN OF IIT KHARAGPUR MME
            </span>
            <Button href="/news" variant="outline" size="sm">
              ← Return to News Directory
            </Button>
          </div>
        </article>

        {/* Related Updates Section */}
        {relatedItems.length > 0 && (
          <div className="mt-16 sm:mt-20">
            <div className="mb-6">
              <span className="font-mono text-xs font-bold text-token-accent uppercase tracking-widest block mb-1">
                MORE UPDATES
              </span>
              <h2 className="font-serif text-2xl font-normal text-token-primary">
                Recent Department Bulletins
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedItems.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/news/${rel.slug}`}
                  className="p-5 bg-surface-elevated border border-token-subtle hover:border-token-accent transition-all group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-token-muted mb-2">
                      <span className="font-bold uppercase text-token-accent">
                        {rel.type}
                      </span>
                      <span>{rel.date}</span>
                    </div>
                    <h3 className="font-serif text-sm font-bold text-token-primary group-hover:text-token-accent transition-colors line-clamp-2">
                      {rel.title}
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-token-accent font-semibold mt-4 block">
                    Read Update →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
