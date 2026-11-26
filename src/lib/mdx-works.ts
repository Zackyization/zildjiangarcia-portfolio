import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { compileMDX } from "next-mdx-remote/rsc";
import {
  BeforeAfterSlider,
  FigmaEmbed,
  UxCallout,
} from "@/components/mdx/MdxComponents";
import { ImageGallery } from "@/components/ImageGallery/ImageGallery";

export type WorkCategory = "product" | "ui-ux" | "hybrid";

export interface WorkFrontmatter {
  title: string;
  slug: string;
  summary: string;
  category: WorkCategory;
  tags: string[];
  datePublished: string;
  role: string;
  status: "published" | "draft";
  featured?: boolean;
  coverImage: string;
  links?: {
    website?: string;
    github?: string;
    figma?: string;
  };
  gallery?: string[];
}

export interface WorkEntry {
  frontmatter: WorkFrontmatter;
  content: string;
}

const WORKS_DIR = path.join(process.cwd(), "src", "content", "works");

function readWorkFiles(): WorkEntry[] {
  if (!fs.existsSync(WORKS_DIR)) return [];

  const files = fs
    .readdirSync(WORKS_DIR)
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".md"));

  return files.map((file) => {
    const fullPath = path.join(WORKS_DIR, file);
    const raw = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(raw);
    const meta = data as Record<string, unknown>;
    const rawLinks = (meta.links ?? {}) as Record<string, unknown>;
    const fallbackSlug = file.replace(/\.mdx?$/, "");

    const frontmatter: WorkFrontmatter = {
      title: String(meta.title ?? fallbackSlug),
      slug: String(meta.slug ?? fallbackSlug),
      summary: String(meta.summary ?? ""),
      category: (meta.category as WorkCategory) ?? "hybrid",
      tags: Array.isArray(meta.tags) ? meta.tags.map(String) : [],
      datePublished: String(meta.datePublished ?? ""),
      role: String(meta.role ?? "Product Engineer & UI/UX Designer"),
      status: meta.status === "draft" ? "draft" : "published",
      featured: Boolean(meta.featured),
      coverImage: String(meta.coverImage ?? "/og-image.webp"),
      links: {
        website: rawLinks.website ? String(rawLinks.website) : undefined,
        github: rawLinks.github ? String(rawLinks.github) : undefined,
        figma: rawLinks.figma ? String(rawLinks.figma) : undefined,
      },
      gallery: Array.isArray(meta.gallery) ? meta.gallery.map(String) : [],
    };

    return { frontmatter, content };
  });
}

export function getAllPublishedWorks(): WorkFrontmatter[] {
  return readWorkFiles()
    .filter((entry) => entry.frontmatter.status === "published")
    .map((entry) => entry.frontmatter)
    .sort((a, b) => {
      const da = Date.parse(a.datePublished) || 0;
      const db = Date.parse(b.datePublished) || 0;
      return db - da;
    });
}

export function getAllWorkSlugs(): string[] {
  return getAllPublishedWorks().map((work) => work.slug);
}

export function getWorkEntryBySlug(slug: string): WorkEntry | undefined {
  const match = readWorkFiles().find(
    (entry) =>
      entry.frontmatter.slug === slug &&
      entry.frontmatter.status === "published",
  );
  return match;
}

export async function renderWorkMdx(source: string) {
  const { content } = await compileMDX({
    source,
    components: {
      BeforeAfterSlider,
      FigmaEmbed,
      UxCallout,
      ImageGallery,
    },
  });
  return content;
}
