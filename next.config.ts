import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 개인별 화면은 브라우저 라우터에서만 짧게 재사용한다.
  experimental: { staleTimes: { dynamic: 300 } },
};

export default nextConfig;
