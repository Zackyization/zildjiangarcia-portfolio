import Link from "next/link";
import { notFound } from "next/navigation";
import { CgFigma } from "react-icons/cg";
import { FaGlobe } from "react-icons/fa";
import { FiArrowLeft } from "react-icons/fi";
import { IoLogoGithub } from "react-icons/io";
import { Breadcrumb } from "@/components/Breadcrumb/Breadcrumb";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { WorkStructuredData } from "@/components/StructuredData/StructuredData";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";
import { generatePageMetadata } from "@/lib/metadata";
import {
  getAllWorkSlugs,
  getWorkEntryBySlug,
  renderWorkMdx,
} from "@/lib/mdx-works";

interface WorkPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllWorkSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: WorkPageProps) {
  const { slug } = await params;
  const entry = getWorkEntryBySlug(slug);
  if (!entry) {
    return generatePageMetadata({
      title: "Project Not Found",
      description: "That project could not be found.",
      path: `/works/${slug}`,
    });
  }

  return generatePageMetadata({
    title: entry.frontmatter.title,
    description: entry.frontmatter.summary,
    path: `/works/${entry.frontmatter.slug}`,
    ogImage: `/works/${entry.frontmatter.slug}/opengraph-image`,
    keywords: entry.frontmatter.tags,
  });
}

export default async function WorkDetailPage({ params }: WorkPageProps) {
  const { slug } = await params;
  const entry = getWorkEntryBySlug(slug);

  if (!entry) {
    return notFound();
  }

  const { frontmatter, content } = entry;
  const compiledMdx = await renderWorkMdx(content);

  return (
    <>
      <WorkStructuredData
        name={frontmatter.title}
        description={frontmatter.summary}
        url={`https://zildjiangarcia.dev/works/${frontmatter.slug}`}
        image={`https://zildjiangarcia.dev${frontmatter.coverImage}`}
        keywords={frontmatter.tags}
        datePublished={frontmatter.datePublished}
      />

      <article className="relative z-10 min-h-screen px-4 sm:px-6 py-12 max-w-5xl mx-auto">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Works", href: "/works" },
            { label: frontmatter.title, href: `/works/${frontmatter.slug}` },
          ]}
        />

        <Link
          href="/works"
          data-cursor="Back"
          className="inline-flex items-center gap-2 rounded-full liquid-glass px-4 py-2 font-outfit text-xs font-bold uppercase tracking-wider text-secondary-text transition-colors hover:border-primary/50 hover:text-primary mb-8"
        >
          <FiArrowLeft size={14} aria-hidden="true" />
          <span>Back to Works</span>
        </Link>

        {/* Hero Header */}
        <LiquidGlassCard className="p-6 sm:p-10 mb-10" interactive={false}>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {frontmatter.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3 py-1 font-outfit text-xs font-semibold text-secondary-text"
              >
                {tag}
              </span>
            ))}
          </div>

          <h1 className="font-outfit text-3xl sm:text-5xl font-bold text-primary-text tracking-tight">
            {frontmatter.title}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-secondary-text leading-relaxed max-w-3xl">
            {frontmatter.summary}
          </p>

          <div className="mt-6 pt-6 border-t border-[var(--glass-border)] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-6 text-xs font-outfit">
              <div>
                <p className="uppercase tracking-[0.18em] text-muted-text font-bold">
                  Role
                </p>
                <p className="mt-1 text-sm font-semibold text-primary-text">
                  {frontmatter.role}
                </p>
              </div>
              <div>
                <p className="uppercase tracking-[0.18em] text-muted-text font-bold">
                  Published
                </p>
                <p className="mt-1 text-sm font-semibold text-primary-text">
                  {frontmatter.datePublished}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {frontmatter.links?.website && (
                <MagneticButton>
                  <a
                    href={frontmatter.links.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="Visit"
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-outfit text-xs font-bold uppercase tracking-wider text-white shadow-[0_8px_24px_var(--primary-glow)] transition-transform hover:scale-105"
                  >
                    <FaGlobe size={15} aria-hidden="true" />
                    <span>Live Site</span>
                  </a>
                </MagneticButton>
              )}
              {frontmatter.links?.figma && (
                <MagneticButton>
                  <a
                    href={frontmatter.links.figma}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="Figma"
                    className="inline-flex items-center gap-2 rounded-full liquid-glass px-5 py-2.5 font-outfit text-xs font-bold uppercase tracking-wider text-primary-text transition-colors hover:border-primary/60 hover:text-primary"
                  >
                    <CgFigma size={16} aria-hidden="true" />
                    <span>Figma</span>
                  </a>
                </MagneticButton>
              )}
              {frontmatter.links?.github && (
                <MagneticButton>
                  <a
                    href={frontmatter.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="Code"
                    className="inline-flex items-center gap-2 rounded-full liquid-glass px-5 py-2.5 font-outfit text-xs font-bold uppercase tracking-wider text-primary-text transition-colors hover:border-primary/60 hover:text-primary"
                  >
                    <IoLogoGithub size={16} aria-hidden="true" />
                    <span>Codebase</span>
                  </a>
                </MagneticButton>
              )}
            </div>
          </div>
        </LiquidGlassCard>

        {/* MDX Case Study Body */}
        <div className="prose prose-lg max-w-none text-secondary-text prose-headings:font-outfit prose-headings:text-primary-text prose-strong:text-primary-text prose-a:text-primary prose-li:marker:text-primary">
          {compiledMdx}
        </div>
      </article>
    </>
  );
}
