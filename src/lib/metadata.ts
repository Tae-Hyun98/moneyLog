import type { Metadata } from "next";
import { authConfig } from "./supabase/config";

export const siteUrl = "https://wonsnap.vercel.app";
export const siteName = "원스냅 (WonSnap)";
export const publicDemo = !authConfig() && process.env.VERCEL_ENV !== "preview";

// 공유 주소에는 거래 ID와 검색 조건이 없는 정적 경로만 사용합니다.
export function pageMetadata(heading: string, description: string, path: string): Metadata {
  const home = path === "/";
  const title = home ? heading : `${heading} | ${siteName}`;
  const image = { url: "/wonsnap-share.png", width: 1200, height: 630, alt: siteName };
  return {
    title, description,
    alternates: { canonical: path },
    robots: { index: home && publicDemo, follow: home && publicDemo },
    openGraph: { type: "website", locale: "ko_KR", siteName, title, description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
