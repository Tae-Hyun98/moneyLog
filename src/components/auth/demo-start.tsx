"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { demoKey, readDemo } from "@/lib/demo";

export function DemoStart({ today }: { today: string }) {
  const router = useRouter();
  const [error, setError] = useState(false);
  function start(showSamples: boolean) {
    try {
      const demo = readDemo(localStorage.getItem(demoKey), today);
      localStorage.setItem(demoKey, JSON.stringify({ ...demo, showSamples }));
      router.replace("/dashborad");
    } catch { setError(true); }
  }
  return <div className="space-y-3 text-center">
    <button className="action min-h-14 w-full text-base" onClick={()=>start(true)}>예시 거래로 시작하기</button>
    <button className="min-h-12 w-full font-semibold" onClick={()=>start(false)}>예시 없이 시작하기</button>
    <p className="hint">데모는 이 브라우저에만 저장됩니다. 기존 기록은 유지돼요.</p>
    {error && <p role="alert">저장소에 접근할 수 없습니다.</p>}
  </div>;
}
