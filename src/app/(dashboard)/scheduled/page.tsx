import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Ledger } from "@/components/transactions/ledger";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("월 고정지출", "이번 달 결제 일정과 완료 내역을 확인하세요.", "/scheduled");

export default function Scheduled() {
  return <div className="mx-auto w-full max-w-2xl space-y-5">
    <h1 className="flex items-center gap-2"><Link className="icon -ml-2" href="/settings" aria-label="설정으로"><ChevronLeft/></Link>월 고정지출</h1>
    <Ledger view="scheduled"/>
    <p className="hint">결제 완료를 누르면 실제 지출이 월 예산에 반영돼요. 하루 지갑에서는 차감하지 않아요.</p>
  </div>;
}
