import Link from "next/link";
import { LogIn } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { Navigation } from "@/components/layout/navigation";
import { ThemeButton } from "@/components/layout/theme";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>
    <aside className="fixed inset-x-0 bottom-0 z-20 border-t bg-card md:inset-y-0 md:w-56 md:border-t-0 md:border-r">
      <div className="hidden h-20 items-center px-7 md:flex"><Brand/></div>
      <Navigation/>
    </aside>
    <div className="md:ml-56">
      <header className="flex h-18 items-center justify-between border-b bg-card px-4 sm:px-8">
        <div className="md:hidden"><Brand/></div>
        <span className="hidden font-semibold md:block">내 가계부</span>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">예시 데이터</span>
          <ThemeButton/>
          <Link href="/login" className="icon" aria-label="로그인"><LogIn size={18}/></Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-7 pb-32 sm:px-8 md:pb-12">{children}</main>
    </div>
  </>;
}
