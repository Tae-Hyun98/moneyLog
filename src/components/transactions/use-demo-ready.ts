"use client";

import { useQuery } from "@tanstack/react-query";
import { upgradeDemoPayments } from "@/lib/demo";
import { planKey } from "@/lib/monthly-plan";

// 초기화 결과만 공유하고 실제 거래와 계획은 브라우저 저장소에서 읽는다.
export function useDemoReady() {
  return useQuery({
    queryKey: ["demo-ready"],
    staleTime: "static",
    queryFn: () => {
      try {
        upgradeDemoPayments();
        window.dispatchEvent(new Event(planKey));
        return "ready" as const;
      } catch {
        return "error" as const;
      }
    },
  }).data;
}
