import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import { DEFAULT_SITE_CONTENT } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const staticRoutes = [
    "",
    "/about",
    "/services",
    "/work",
    "/creators",
    "/contact",
    "/privacy",
    "/terms",
  ];

  const caseRoutes = DEFAULT_SITE_CONTENT.caseStudies.map((cs) => `/work/${cs.slug}`);

  return [...staticRoutes, ...caseRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route.startsWith("/work/") ? 0.8 : 0.7,
  }));
}
