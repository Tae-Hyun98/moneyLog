import { redirect } from "next/navigation";
import { Suspense } from "react";
import { authConfig } from "@/lib/supabase/config";
import { currentUser } from "@/lib/supabase/server";
import { documentUser, loadSettings } from "@/lib/supabase/ledger-start";
import { AccountProvider } from "@/components/budget/owner";
import { getToday } from "@/lib/today";
import { Logout } from "@/components/auth/logout";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { TransactionProvider } from "@/components/transactions/modal";
import { Navigation } from "@/components/layout/navigation";
import { ThemeButton } from "@/components/layout/theme";
import { InstallProvider } from "@/components/layout/install-app";

export default async function DashboardShell({ children }: { children: React.ReactNode }) {
  const [user, today] = await Promise.all([currentUser(), getToday()]);
  if (authConfig() && !user) redirect("/login");
  const initial = user && await documentUser() ? loadSettings(user).catch(() => null) : undefined;
  return <AccountProvider initial={initial} month={today.iso.slice(0, 7)} owner={user?.id ?? ""} preferences={user?.preferences ?? null} key={user?.id ?? "demo"}>
    <TransactionProvider today={today.iso}>
    <aside className="app-navigation fixed z-20 md:overflow-y-auto md:bg-card md:inset-y-0 md:w-56 md:border-r">
      <div className="hidden h-16 items-center px-7 md:flex"><Brand/></div>
      <Suspense><Navigation/></Suspense>
    </aside>
    <div className="md:ml-56">
      <header className="app-head flex h-16 items-center justify-between bg-card md:border-b md:px-8 xl:px-12">
        <div className="md:hidden"><Brand/></div>
        <span className="hidden font-medium text-muted-foreground md:block">내 가계부</span>
        <div className="flex items-center gap-1">
          {!user && <span className="mr-1 border-r pr-3 text-xs text-muted-foreground">데모</span>}
          <ThemeButton/>
          {user ? <Logout/> : <Link href="/login" className="icon" aria-label="로그인"><LogIn size={18}/></Link>}
        </div>
      </header>
      <main className="app-content mx-auto flex max-w-[1200px] flex-col gap-6 pt-2 pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:px-8 md:pt-8 md:pb-12 xl:px-12 xl:pt-10">
        <InstallProvider>{children}</InstallProvider>
      </main>
    </div>
    </TransactionProvider>
  </AccountProvider>;
}
