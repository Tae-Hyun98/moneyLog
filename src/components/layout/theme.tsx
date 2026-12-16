"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme();
  return <button className="icon" aria-label="라이트 모드와 다크 모드 전환"
    onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
    <Moon className="dark:hidden" size={19}/><Sun size={19} className="hidden dark:block"/>
  </button>;
}

export function ThemeSelect() {
  const { theme, setTheme } = useTheme();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return <label>화면 모드
    <select disabled={!ready} value={ready ? theme : "system"} onChange={e => setTheme(e.target.value)}>
      <option value="system">기기 설정 따르기</option>
      <option value="light">라이트 모드</option>
      <option value="dark">다크 모드</option>
    </select>
  </label>;
}
