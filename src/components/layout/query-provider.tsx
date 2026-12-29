"use client";

import { createLedgerClient } from "@/lib/ledger-queries";
import { QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createLedgerClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
