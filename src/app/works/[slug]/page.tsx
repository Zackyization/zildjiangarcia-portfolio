import Link from "next/link";
import { notFound } from "next/navigation";
import { CgFigma } from "react-icons/cg";
import { FaGlobe } from "react-icons/fa";
import { FiArrowLeft } from "react-icons/fi";
import { IoLogoGithub } from "react-icons/io";
import { Breadcrumb } from "@/components/Breadcrumb/Breadcrumb";
import { WorkStructuredData } from "@/components/StructuredData/StructuredData";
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
      noIndex: true,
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

      <article className="mx-auto min-h-screen max-w-5xl px-6 sm:px-10 py-14">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Works", href: "/works" },
            { label: frontmatter.title, href: `/works/${frontmatter.slug}` },
          ]}
        />

        <Link
          href="/works"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-secondary)] transition-[color] duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] mb-8"
        >
          <FiArrowLeft size={15} aria-hidden="true" />
          <span>Back to works</span>
        </Link>

        {/* Swiss Header Block */}
        <header className="border-t border-b border-[var(--hairline)] py-8 mb-12 space-y-6">
          <p className="text-sm text-[var(--ink-muted)]">
            {frontmatter.tags.join(" · ")}
          </p>

          <h1 className="font-[var(--font-display)] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--ink-primary)]">
            {frontmatter.title}
          </h1>

          <p className="text-base text-[var(--ink-secondary)] leading-relaxed max-w-[65ch]">
            {frontmatter.summary}
          </p>

          <div className="pt-6 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-6">
            <dl className="flex flex-wrap gap-8 text-sm">
              <div>
                <dt className="text-[var(--ink-muted)]">Role</dt>
                <dd className="mt-1 font-medium text-[var(--ink-primary)]">
                  {frontmatter.role}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-muted)]">Published</dt>
                <dd className="mt-1 font-medium text-[var(--ink-primary)] tabular-nums">
                  {frontmatter.datePublished}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-4">
              {frontmatter.links?.website && (
                <a
                  href={frontmatter.links.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[var(--ink-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--bg-base)] transition-[background-color,color] duration-150 hover:bg-[var(--accent)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <FaGlobe size={15} aria-hidden="true" />
                  <span>Live site</span>
                </a>
              )}
              {frontmatter.links?.figma && (
                <a
                  href={frontmatter.links.figma}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[var(--hairline)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-[border-color,color] duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <CgFigma size={16} aria-hidden="true" />
                  <span>Figma</span>
                </a>
              )}
              {frontmatter.links?.github && (
                <a
                  href={frontmatter.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[var(--hairline)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-[border-color,color] duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <IoLogoGithub size={16} aria-hidden="true" />
                  <span>Codebase</span>
                </a>
              )}
            </div>
          </div>
        </header>

        {/* MDX Body */}
        <div className="prose prose-base max-w-[65ch] text-[var(--ink-secondary)] prose-headings:font-[var(--font-display)] prose-headings:text-[var(--ink-primary)] prose-h2:text-[28px] prose-strong:text-[var(--ink-primary)] prose-a:text-[var(--accent)] prose-li:marker:text-[var(--accent)]">
          {compiledMdx}
        </div>
      </article>
    </>
  );
}
