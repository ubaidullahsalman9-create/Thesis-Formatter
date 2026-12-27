import type { MetadataRoute } from "next";
import { UNIVERSITY_PRESETS } from "@/engine/presets";
import { RESOURCE_GUIDES } from "@/data/resources";
import { SITE_CONFIG } from "@/config/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.baseUrl;

  const coreRoutes = [
    { path: "/", priority: 1.0, lastModified: "2026-12-27" },
    { path: "/thesis-formatter/", priority: 0.9, lastModified: "2026-12-27" },
    { path: "/thesis-formatting-checker/", priority: 0.9, lastModified: "2026-12-27" },
    { path: "/dissertation-formatter/", priority: 0.9, lastModified: "2026-12-27" },
    { path: "/research-paper-formatter/", priority: 0.8, lastModified: "2026-12-27" },
    { path: "/academic-document-formatter/", priority: 0.8, lastModified: "2026-12-27" },
    { path: "/university-thesis-formatting/", priority: 0.9, lastModified: "2026-12-27" },
    { path: "/resources/", priority: 0.8, lastModified: "2026-12-27" },
    { path: "/about/", priority: 0.5, lastModified: "2026-12-27" },
    { path: "/contact/", priority: 0.5, lastModified: "2026-12-27" },
    { path: "/privacy-policy/", priority: 0.4, lastModified: "2026-12-27" },
    { path: "/terms-of-use/", priority: 0.4, lastModified: "2026-12-27" },
  ];

  // Exclude demonstration preset and internal non-public presets
  const universityRoutes = UNIVERSITY_PRESETS.filter(
    (p) => p.isPublic !== false && !p.isDemonstrationPreset
  ).map((p) => ({
    path: `/thesis-formatting/${p.slug}/`,
    priority: 0.8,
    lastModified: p.verifiedAt || "2026-12-24",
  }));

  const resourceRoutes = RESOURCE_GUIDES.map((g) => ({
    path: `/resources/${g.slug}/`,
    priority: 0.7,
    lastModified: g.updatedAt,
  }));

  return [...coreRoutes, ...universityRoutes, ...resourceRoutes].map((item) => ({
    url: `${baseUrl}${item.path}`,
    lastModified: new Date(item.lastModified),
    changeFrequency: "monthly",
    priority: item.priority,
  }));
}
