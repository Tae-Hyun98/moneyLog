import Link from "next/link";
import { Settings, ChevronRight, Banknote } from "lucide-react";
import { getToday } from "@/lib/today";
import { pageMetadata } from "@/lib/metadata";
import { currentUser } from "@/lib/supabase/server";
import { Profile } from "@/components/layout/profile";
import { BudgetPanel } from "@/components/budget/panel";
import { DailyButton } from "@/components/dashboard/daily-wallet";
import { Ledger } from "@/components/transactions/ledger";

export const metadata = pageMetadata("관리", "하루 생활비와 월 예산, 결제 일정, 급여를 관리하세요.", "/manage");

export default async function Manage() {
  const [today, user] = await Promise.all([getToday(), currentUser()]);
  return <>
    <div className="flex items-center justify-between"><h1>관리</h1><Link className="icon" href="/settings" aria-label="설정 열기"><Settings size={22}/></Link></div>
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.3fr]">
      <div className="min-w-0 space-y-4">
        <Profile username={user?.username}/>
        <Link className="menu-row hidden lg:flex" href="/settings"><span><Settings/></span>설정 <span className="hint">화면 · 계정</span></Link>
      </div>
      <section className="surface">
        <h2 className="mb-3">생활비</h2>
        <DailyButton/>
        <BudgetPanel menu month={today.iso.slice(0, 7)}/>
        <Ledger view="manage"/>
        <Link className="menu-row" href="/plan?section=salary">
          <span className="bg-emerald-500/10 text-income"><Banknote/></span>급여 계산
          <span className="hint flex items-center gap-1">실수령액 보기<ChevronRight/></span>
        </Link>
        <Link className="menu-row mt-3 rounded-t-none border-t pt-4 lg:hidden" href="/settings">
          <span><Settings/></span>설정 <span className="hint">화면 · 계정</span>
        </Link>
      </section>
    </div>
  </>;
}
