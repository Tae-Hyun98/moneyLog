import { monthKey, validEntry } from "./ledger";
import type { Transaction } from "@/types/transaction";

const samples = [
  { id:"1", day:16, title:"점심 식사", category:"식비", amount:-12500 },
  { id:"2", day:15, title:"교통카드 충전", category:"교통", amount:-50000 },
  { id:"3", day:14, title:"디자인 외주", category:"부수입", amount:350000 },
  { id:"4", day:12, title:"겨울 코트", category:"쇼핑", amount:-189000 },
  { id:"5", day:10, title:"마트 장보기", category:"식비", amount:-86500 },
  { id:"6", day:5, title:"월세", category:"주거", amount:-650000 },
  { id:"7", day:1, title:"급여", category:"급여", amount:3200000 },
];

export function sampleRows(iso: string): Transaction[] {
  const dayOfMonth = Number(iso.slice(-2));
  const rows = samples.map(({ day, ...item }) => ({
    ...item, memo: "",
    date: iso.slice(0, 8) + String(Math.min(day, dayOfMonth)).padStart(2, "0"),
    title: item.category === "급여" ? Number(iso.slice(5, 7)) + "월 급여" : item.title,
  }));
  const history = [1100000, 1420000, 1180000, 1620000, 1290000].map((amount, i) => ({
    id: String(i + 8), date: monthKey(iso, -i - 1) + "-01", title: "월 지출 예시",
    amount: -amount, category: "기타", memo: "",
  }));
  return [...rows, ...history];
}

export const isSample = (id: string) => /^\d+$/.test(id);
export const demoKey = "moneylog:transactions:v1";
export type Demo = { rows: Transaction[]; showSamples: boolean };

export function readDemo(raw: string | null, today: string): Demo {
  if (raw === null) return { rows: sampleRows(today), showSamples: true };
  const data: Demo = JSON.parse(raw);
  if (!data || typeof data.showSamples !== "boolean" || !Array.isArray(data.rows)
    || !data.rows.every(row => validEntry(row) && typeof row.id === "string" && /^[\da-f-]+$/i.test(row.id))) {
    throw new Error("거래 내역을 읽을 수 없습니다.");
  }
  return data;
}
