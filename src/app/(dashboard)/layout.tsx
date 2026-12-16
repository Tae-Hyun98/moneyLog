import Link from "next/link";
import { LogIn } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { Navigation } from "@/components/layout/navigation";
import { ThemeButton } from "@/components/layout/theme";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>
    <aside className="fixed inset-x-0 bottom-0 z-20 border-t bg-card md:inset-y-0 md:w-56 md:border-t-0 md:border-r">
      <div className="hidden h-16 items-center px-7 md:flex"><Brand/></div>
      <Navigation/>
    </aside>
    <div className="md:ml-56">
      <header className="flex h-16 items-center justify-between border-b bg-card px-4 sm:px-8">
        <div className="md:hidden"><Brand/></div>
        <span className="hidden font-medium text-muted-foreground md:block">내 가계부</span>
        <div className="flex items-center gap-1">
          <span className="mr-1 border-r pr-3 text-xs text-muted-foreground">예시 데이터</span>
          <ThemeButton/>
          <Link href="/login" className="icon" aria-label="로그인"><LogIn size={18}/></Link>
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] space-y-5 px-4 pt-7 pb-32 sm:px-8 xl:px-12 xl:pt-10 md:pb-12">{children}</main>
    </div>
  </>;
}
