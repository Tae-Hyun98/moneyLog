"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Download } from "lucide-react";
import { Card } from "@/components/ui/card";

type InstallEvent = Event & { prompt(): Promise<unknown> };

const InstallContext = createContext<{ installed: boolean; request: InstallEvent | null; install: () => Promise<void>; failed: boolean } | null>(null);

export function InstallProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    function ready(event: Event) {
      if (!("prompt" in event) || typeof event.prompt !== "function") return;
      event.preventDefault();
      setRequest(event as InstallEvent);
      setFailed(false);
    }
    function complete() {
      setInstalled(true);
      setRequest(null);
    }
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", complete);
    return () => {
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", complete);
    };
  }, []);

  async function install() {
    if (!request) return;
    setRequest(null);
    try {
      await request.prompt();
    } catch {
      setFailed(true);
    }
  }

  return <InstallContext value={{ installed, request, install, failed }}>{children}</InstallContext>;
}

export function InstallApp() {
  const state = useContext(InstallContext);
  if (!state || state.installed) return null;
  const { request, install, failed } = state;
  return <Card className="max-w-xl space-y-4">
    <h2>홈 화면에 추가</h2>
    <p className="hint">원스냅 아이콘을 눌러 홈을 열 수 있습니다. 인터넷 연결이 필요합니다.</p>
    {request ? (
      <button type="button" className="action w-full sm:w-auto" onClick={install}>
        <Download size={17}/>원스냅 설치
      </button>
    ) : (
      <details>
        <summary className="cursor-pointer py-2 font-semibold text-primary">기기별 설치 방법</summary>
        <dl className="space-y-3 rounded-xl bg-background p-4">
          <div><dt className="font-semibold">Android · Chrome</dt>
            <dd className="hint mt-1">브라우저 메뉴에서 앱 설치 또는 홈 화면에 추가를 선택하세요.</dd></div>
          <div><dt className="font-semibold">iPhone · Safari</dt>
            <dd className="hint mt-1">공유 메뉴에서 홈 화면에 추가를 선택하세요.</dd></div>
        </dl>
      </details>
    )}
    {failed && <p role="alert" className="text-expense">설치 창을 열지 못했습니다. 브라우저 메뉴를 이용해 주세요.</p>}
  </Card>;
}
