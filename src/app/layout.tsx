import type { Metadata, Viewport } from "next";
import { siteName, siteUrl } from "@/lib/metadata";
import { ThemeProvider } from "next-themes";
import { QueryProvider } from "@/components/layout/query-provider";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  robots: { index: false, follow: false },
  title: "원스냅 (WonSnap) | 나의 가계부",
  description: "매달 수입과 지출을 한눈에 확인하세요.",
  icons: { icon: "/wonsnap-192.png", apple: "/wonsnap-180.png" },
  appleWebApp: { capable: true, title: "원스냅" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ko" suppressHydrationWarning>
    <body>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <QueryProvider>{children}</QueryProvider>
      </ThemeProvider>
    </body>
  </html>;
}
