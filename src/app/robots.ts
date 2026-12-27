import type { MetadataRoute } from "next";
import { publicDemo, siteUrl } from "@/lib/metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/logout" },
    sitemap: publicDemo ? `${siteUrl}/sitemap.xml` : undefined,
  };
}
