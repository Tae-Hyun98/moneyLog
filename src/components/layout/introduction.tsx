import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, ChartColumn, ReceiptText } from "lucide-react";
import { siteUrl } from "@/lib/metadata";
import { Brand } from "./brand";
import { ThemeButton } from "./theme";

const site = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "원스냅",
  alternateName: "WonSnap",
  url: `${siteUrl}/`,
  inLanguage: "ko-KR",
};

const features = [
  { icon: CalendarCheck, title: "월 예산과 고정비", text: "월세와 통신비처럼 앞으로 나갈 돈을 미리 빼고 남은 생활비를 계산해요." },
  { icon: ReceiptText, title: "빠른 지출 기록", text: "금액을 입력하면 저장하기 전에 오늘 얼마가 남는지 바로 보여줘요." },
  { icon: ChartColumn, title: "월별 소비 통계", text: "지난 6개월의 지출 추이와 식비, 교통비 등 항목별 비중을 비교해요." },
];

export function Introduction() {
  return <div className="mx-auto max-w-6xl px-4 pb-12 min-[370px]:px-6 sm:px-8">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(site).replace(/</g, "\\u003c") }}/>
    <header className="flex min-h-20 items-center justify-between">
      <Brand/><ThemeButton/>
    </header>
    <main>
      <section className="grid items-center gap-9 py-9 md:grid-cols-2 md:gap-12 md:py-24">
        <div>
          <p className="mb-4 font-bold text-primary">원스냅 가계부</p>
          <h1 className="text-[clamp(2rem,4.6vw,3.75rem)] leading-[1.16] tracking-[-.05em]">오늘은 얼마까지<br/>써도 될까요?</h1>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-muted-foreground md:text-lg">
            월 예산에서 이미 쓴 돈과 고정비를 빼고, 남은 날짜에 맞춰 오늘 쓸 수 있는 금액을 알려드려요.
          </p>
          <Link className="action mt-7 w-full sm:w-auto sm:px-7" href="/login">원스냅 로그인 <ArrowRight size={18}/></Link>
        </div>
        <div className="rounded-[28px] border bg-card p-5 shadow-sm sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">오늘 더 쓸 수 있는 돈 · 예시</p>
              <strong className="text-[clamp(1.8rem,4vw,3rem)] tracking-tight">38,000원</strong>
            </div>
            <Image src="/wallet.svg" alt="" width={112} height={102} className="w-1/4"/>
          </div>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-accent"><div className="h-full w-[24%] rounded-full bg-primary"/></div>
          <div className="mt-3 flex justify-between text-sm"><span>오늘 사용 12,000원</span><span>하루 한도 50,000원</span></div>
          <p className="mt-6 border-t pt-5 leading-relaxed text-muted-foreground">남은 생활비가 50만 원이고 오늘부터 월말까지 10일이면 하루에 5만 원씩 쓸 수 있어요.</p>
        </div>
      </section>
      <section aria-label="원스냅 주요 기능" className="grid gap-7 border-t pt-8 md:grid-cols-3 md:gap-12 md:pt-12">
        {features.map(({ icon: Icon, title, text }) => <div key={title}>
          <Icon className="mb-3 text-primary" aria-hidden/>
          <h2>{title}</h2><p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
        </div>)}
      </section>
    </main>
  </div>;
}
