"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Select } from "@/components/ui/select";

export function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme();
  return <button type="button" className="icon relative" aria-label="라이트 모드와 다크 모드 전환"
    onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
    <Moon className="dark:hidden" size={19}/><Sun size={19} className="hidden dark:block"/>
    <span aria-hidden="true" className="icon-tooltip">
      <span className="dark:hidden">다크 모드</span>
      <span className="hidden dark:inline">라이트 모드</span>
    </span>
  </button>;
}

export function ThemeSelect() {
  const { theme, setTheme } = useTheme();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return <Select label="화면 모드" disabled={!ready} value={ready ? theme : "system"} onChange={setTheme}
    options={[
      { value: "system", label: "기기 설정 따르기" },
      { value: "light", label: "라이트 모드" },
      { value: "dark", label: "다크 모드" },
    ]}/>;
}
