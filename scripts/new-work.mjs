#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const rawSlug = process.argv[2];
if (!rawSlug) {
  console.error("Usage: pnpm new:work <slug>");
  process.exit(1);
}

const slug = rawSlug
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, "-")
  .replace(/(^-|-$)/g, "");

const root = process.cwd();
const mdxPath = path.join(root, "src", "content", "works", `${slug}.mdx`);
const assetsDir = path.join(root, "public", "assets", "works", slug);

if (fs.existsSync(mdxPath)) {
  console.error(`Work already exists: ${mdxPath}`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(mdxPath), { recursive: true });
fs.mkdirSync(assetsDir, { recursive: true });

const title = slug
  .split("-")
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join(" ");

const today = new Date().toLocaleDateString("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const template = `---
title: "${title}"
slug: "${slug}"
summary: "Short one-line summary of the problem and what shipped."
category: "hybrid"
tags:
  - "UI/UX"
  - "Product Engineering"
datePublished: "${today}"
role: "Product Engineer & UI/UX Designer"
status: "draft"
featured: false
coverImage: "/assets/works/${slug}/preview.png"
links:
  website: ""
  figma: ""
  github: ""
gallery:
  - "/assets/works/${slug}/preview.png"
---

Ok so here's the backstory for ${title}.

<UxCallout
  friction="Describe what felt slow, noisy, or confusing for users before."
  fix="Explain the design and engineering decision that removed the friction."
  result="Share what actually got better once people used it."
/>

## Design and Architecture Notes

Break down the key flows, tradeoffs, and what you learned shipping it.
`;

fs.writeFileSync(mdxPath, template, "utf8");
console.log(`Created ${mdxPath}`);
console.log(`Created ${assetsDir}`);
