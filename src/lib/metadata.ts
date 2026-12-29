import type { Metadata } from "next";
import { authConfig } from "./supabase/config";

export const siteUrl = "https://wonsnap.vercel.app";
export const siteName = "원스냅 (WonSnap)";
export const publicSite = process.env.VERCEL_ENV === "production" && !!authConfig();

// 공유 주소에는 거래 ID와 검색 조건이 없는 정적 경로만 사용합니다.
export function pageMetadata(heading: string, description: string, path: string): Metadata {
  const home = path === "/";
  const title = home ? heading : `${heading} | ${siteName}`;
  const image = { url: "/wonsnap-share.png", width: 1200, height: 630, alt: siteName };
  return {
    title, description,
    alternates: { canonical: path },
    robots: { index: false, follow: false },
    openGraph: { type: "website", locale: "ko_KR", siteName, title, description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function introductionMetadata(): Metadata {
  const naver = process.env.NAVER_SITE_VERIFICATION?.trim();
  return {
    ...pageMetadata(
      "원스냅(WonSnap) | 오늘 쓸 수 있는 돈을 알려주는 가계부",
      "월 예산에서 지출과 결제 예정인 고정비를 빼고 오늘 쓸 수 있는 금액을 확인하세요. 원스냅에서 매일의 수입과 지출을 기록하고 월별 소비 통계를 비교해 보세요.",
      "/",
    ),
    robots: { index: publicSite, follow: publicSite },
    verification: publicSite ? {
      google: process.env.GOOGLE_SITE_VERIFICATION?.trim() || undefined,
      other: naver ? { "naver-site-verification": naver } : undefined,
    } : undefined,
  };
}
