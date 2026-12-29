import type { MetadataRoute } from "next";
import { publicSite, siteUrl } from "@/lib/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicSite ? [{ url: `${siteUrl}/` }] : [];
}
