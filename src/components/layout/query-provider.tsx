"use client";

import { createLedgerClient } from "@/lib/ledger-queries";
import { focusManager, onlineManager, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createLedgerClient);
  useEffect(() => {
    // 활성 화면은 QueryClient가 동기화한다. 나머지는 다시 열 때 기존 값을 유지하며 갱신한다.
    function markInactive(resumed: boolean) {
      if (resumed) void client.invalidateQueries({ type: "inactive", refetchType: "none" });
    }
    const focus = focusManager.subscribe(markInactive);
    const online = onlineManager.subscribe(markInactive);
    return () => { focus(); online(); };
  }, [client]);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
