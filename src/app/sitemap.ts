import type { MetadataRoute } from "next";
import { publicDemo, siteUrl } from "@/lib/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicDemo ? [{ url: `${siteUrl}/` }] : [];
}
