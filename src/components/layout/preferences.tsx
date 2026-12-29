"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { refreshSettings } from "@/lib/ledger-queries";
import { savePreference } from "@/app/(dashboard)/preferences";
import { readPreferences, type Preferences } from "@/lib/preferences";

const Context = createContext<Preferences | null>(null);
const storageKey = "wonsnap:demo:preferences";

export function PreferencesProvider({ value, children }: { value: Preferences | null; children: ReactNode }) {
  return <Context value={value}>{children}</Context>;
}

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(storageKey, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(storageKey, refresh);
  };
}

function snapshot() {
  try { return localStorage.getItem(storageKey); }
  catch { return null; }
}

function parse(raw: string | null | undefined) {
  try { return readPreferences(JSON.parse(raw || "{}")); }
  catch { return readPreferences({}); }
}

export function usePreferences() {
  const client = useQueryClient();
  const account = useContext(Context);
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined);
  async function save(key: keyof Preferences, value: string | number | null) {
    try {
      if (account) {
        const message = await savePreference(key, value);
        if (!message) await refreshSettings(client);
        return message;
      }
      const current = parse(snapshot());
      localStorage.setItem(storageKey, JSON.stringify({
        wonsnap_daily: current.daily, wonsnap_nickname: current.nickname, ["wonsnap_" + key]: value,
      }));
      window.dispatchEvent(new Event(storageKey));
      return null;
    } catch { return "설정을 저장하지 못했습니다. 다시 시도해 주세요."; }
  }
  return { ...(account ?? parse(raw)), ready: !!account || raw !== undefined, save };
}
