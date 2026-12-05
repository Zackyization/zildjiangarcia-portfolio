import type { MetadataRoute } from "next";
import { getAllPublishedWorks } from "@/lib/mdx-works";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://zildjiangarcia.dev";

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${baseUrl}/works`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/lab`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/play`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const workRoutes: MetadataRoute.Sitemap = getAllPublishedWorks().map(
    (work) => {
      const parsedDate = Date.parse(work.datePublished);
      return {
        url: `${baseUrl}/works/${work.slug}`,
        lastModified: Number.isNaN(parsedDate)
          ? new Date()
          : new Date(parsedDate),
        changeFrequency: "monthly",
        priority: 0.7,
      };
    },
  );

  return [...staticRoutes, ...workRoutes];
}
