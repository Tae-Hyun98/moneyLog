import type { Viewport } from "next";
import { ThemeProvider } from "next-themes";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export const metadata = {
  title: "MoneyLog | 나의 가계부",
  description: "매달 수입과 지출을 한눈에 확인하세요.",
  icons: { icon: "/moneylog-192.png", apple: "/moneylog-180.png" },
  appleWebApp: { capable: true, title: "MoneyLog" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ko" suppressHydrationWarning>
    <body>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        {children}
      </ThemeProvider>
    </body>
  </html>;
}
