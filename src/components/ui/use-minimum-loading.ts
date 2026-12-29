"use client";

import { useLayoutEffect, useState } from "react";

const minimumMs = 2_000;

// 화면에 표시할 데이터가 없을 때만 시작한다. 캐시 조회와 백그라운드 동기화는 지연하지 않는다.
// 빠른 기록처럼 대기가 필요 없는 화면은 null을 전달한다.
export function useMinimumLoading(loading: boolean, key: string | null) {
  const [heldKey, setHeldKey] = useState(loading ? key : null);
  useLayoutEffect(() => {
    if (loading) setHeldKey(key);
  }, [loading, key]);
  useLayoutEffect(() => {
    if (!heldKey) return;
    if (heldKey !== key) {
      setHeldKey(null);
      return;
    }
    const timer = window.setTimeout(() => setHeldKey(null), minimumMs);
    return () => window.clearTimeout(timer);
  }, [heldKey, key]);
  return key !== null && (loading || heldKey === key);
}
