import { getToday } from "@/lib/today";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Transaction } from "@/types/transaction";

export async function Editor({ item }: { item?: Transaction }) {
  const today = await getToday();
  return <Card className="mx-auto max-w-xl space-y-5">
    <h1>{item ? "거래 수정" : "거래 등록"}</h1>
    <p className="hint">미리보기 화면입니다. 입력한 내용은 저장되지 않습니다.</p>
    <label>유형<select defaultValue={item && item.amount>0 ? "수입":"지출"}><option>지출</option><option>수입</option></select></label>
    <label>거래명<Input defaultValue={item?.title} placeholder="예) 점심 식사"/></label>
    <label>금액 (원)<Input type="number" min="1" placeholder="0" defaultValue={item && Math.abs(item.amount)}/></label>
    <label>날짜<Input type="date" defaultValue={item?.date ?? today.iso}/></label>
    <label>카테고리<select defaultValue={item?.category}>
      {["식비","교통","주거","쇼핑","급여","부수입","기타"].map(c=><option key={c}>{c}</option>)}
    </select></label>
    <label>메모<Input placeholder="선택 사항"/></label>
    <div className="flex items-center justify-end gap-6"><Link className="text-link" href="/transactions">목록으로</Link><button disabled className="action">저장</button></div>
  </Card>;
}
