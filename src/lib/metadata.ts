import type { Metadata } from "next";

interface GenerateMetadataParams {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  keywords?: string[];
  noIndex?: boolean;
}

export function generatePageMetadata({
  title,
  description,
  path,
  ogImage = "/og-image.webp",
  keywords = [],
  noIndex = false,
}: GenerateMetadataParams): Metadata {
  const url = `https://zildjiangarcia.dev${path}`;

  return {
    title,
    description,
    keywords: [
      "Zildjian Garcia",
      "Zee Jay",
      "Product Engineer",
      "Software Engineer",
      "Solution Architect",
      "Cloud Architect",
      "UI/UX Designer",
      "Design Systems",
      "Google",
      "Singapore",
      "Portfolio",
      ...keywords,
    ],
    openGraph: {
      type: "website",
      siteName: "Zildjian Garcia",
      title: `Zildjian Garcia - ${title}`,
      description,
      url,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Zildjian Garcia - ${title}`,
      description,
      images: [ogImage],
    },
    alternates: {
      canonical: path,
    },
    ...(noIndex && {
      robots: {
        index: false,
        follow: false,
      },
    }),
  };
}
