import type { MetadataRoute } from "next";
import { publicSite, siteUrl } from "@/lib/metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/logout" },
    sitemap: publicSite ? `${siteUrl}/sitemap.xml` : undefined,
  };
}
