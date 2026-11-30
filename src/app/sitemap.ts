import type { MetadataRoute } from "next";
import { SITE_BASE_URL } from "@/lib/siteConfig";
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_BASE_URL}/`,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_BASE_URL}/contact/`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
