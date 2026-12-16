import type { Transaction } from "@/types/transaction";

export const transactions: Transaction[] = [
  { id:"1", date:"2026-12-16", title:"점심 식사", category:"식비", amount:-12500 },
  { id:"2", date:"2026-12-15", title:"교통카드 충전", category:"교통", amount:-50000 },
  { id:"3", date:"2026-12-14", title:"디자인 외주", category:"부수입", amount:350000 },
  { id:"4", date:"2026-12-12", title:"겨울 코트", category:"쇼핑", amount:-189000 },
  { id:"5", date:"2026-12-10", title:"마트 장보기", category:"식비", amount:-86500 },
  { id:"6", date:"2026-12-05", title:"월세", category:"주거", amount:-650000 },
  { id:"7", date:"2026-12-01", title:"12월 급여", category:"급여", amount:3200000 },
];

export const won = (value: number) => value.toLocaleString("ko-KR") + "원";
export const income = transactions.reduce((sum,t) => sum + Math.max(t.amount,0),0);
export const expense = transactions.reduce((sum,t) => sum - Math.min(t.amount,0),0);
export const trend = [1290000, 1620000, 1180000, 1420000, 1100000, expense]
  .map((amount,i) => ({ month: (i+7)+"월", amount }));
export const categories = ["주거","쇼핑","식비","교통"].map(category => ({
  category, amount: transactions.filter(t => t.category === category).reduce((sum,t) => sum - t.amount,0)
}));
