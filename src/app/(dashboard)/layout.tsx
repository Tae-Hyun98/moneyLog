import { redirect } from "next/navigation";
import { Suspense } from "react";
import { authConfig } from "@/lib/supabase/config";
import { currentUser } from "@/lib/supabase/server";
import { BudgetOwner } from "@/components/budget/owner";
import { loadBudgets } from "@/lib/supabase/budgets";
import { Logout } from "@/components/auth/logout";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { PreferencesProvider } from "@/components/layout/preferences";
import { TransactionProvider } from "@/components/transactions/modal";
import { Navigation } from "@/components/layout/navigation";
import { ThemeButton } from "@/components/layout/theme";
import { InstallProvider } from "@/components/layout/install-app";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (authConfig() && !user) redirect("/login");
  return <BudgetOwner value={user ? await loadBudgets(user.id) : null} key={user?.id ?? 'demo'}>
    <PreferencesProvider value={user?.preferences ?? null}>
    <TransactionProvider>
    <aside className="app-navigation fixed bottom-0 z-20 md:overflow-y-auto border-t bg-card md:inset-y-0 md:w-56 md:border-t-0 md:border-r">
      <div className="hidden h-16 items-center px-7 md:flex"><Brand/></div>
      <Suspense><Navigation/></Suspense>
    </aside>
    <div className="md:ml-56">
      <header className="app-head flex h-16 items-center justify-between bg-card px-4 min-[370px]:px-6 sm:px-8 md:border-b">
        <div className="md:hidden"><Brand/></div>
        <span className="hidden font-medium text-muted-foreground md:block">내 가계부</span>
        <div className="flex items-center gap-1">
          {!user && <span className="mr-1 border-r pr-3 text-xs text-muted-foreground">데모</span>}
          <ThemeButton/>
          {user ? <Logout/> : <Link href="/login" className="icon" aria-label="로그인"><LogIn size={18}/></Link>}
        </div>
      </header>
      <main className="app-content mx-auto flex max-w-[1200px] flex-col gap-5 px-4 pt-1 min-[370px]:px-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:gap-6 md:pt-7 sm:px-8 xl:px-12 xl:pt-10 md:pb-12">
        <InstallProvider>{children}</InstallProvider>
      </main>
    </div>
    </TransactionProvider>
    </PreferencesProvider>
  </BudgetOwner>;
}
