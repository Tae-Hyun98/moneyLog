import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "원스냅 (WonSnap)",
    short_name: "원스냅",
    description: "월 예산과 거래 내역, 고정비를 관리하는 개인 가계부",
    lang: "ko",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f7f8fa",
    theme_color: "#2056c6",
    icons: [
      { src: "/wonsnap-192.png", sizes: "192x192", type: "image/png" },
      { src: "/wonsnap-512.png", sizes: "512x512", type: "image/png" },
      { src: "/wonsnap-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
