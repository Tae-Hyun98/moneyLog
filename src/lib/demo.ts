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

export function transactionsFor(iso: string): Transaction[] {
  const dayOfMonth = Number(iso.slice(-2));
  return samples.map(({ day, ...item }) => ({
    ...item,
    date: iso.slice(0, 8) + String(Math.min(day, dayOfMonth)).padStart(2, "0"),
    title: item.category === "급여" ? Number(iso.slice(5, 7)) + "월 급여" : item.title,
  }));
}

export const won = (value: number) => value.toLocaleString("ko-KR") + "원";
export const income = samples.reduce((sum,t) => sum + Math.max(t.amount,0),0);
export const expense = samples.reduce((sum,t) => sum - Math.min(t.amount,0),0);
export const trendFor = (month: number) => [1290000, 1620000, 1180000, 1420000, 1100000, expense]
  .map((amount,i) => ({ month: ((month + i + 6) % 12 + 1)+"월", amount }));
export const categories = ["주거","쇼핑","식비","교통"].map(category => ({
  category, amount: samples.filter(t => t.category === category).reduce((sum,t) => sum - t.amount,0)
}));
