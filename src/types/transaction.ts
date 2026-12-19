export type Transaction = {
  id: string;
  date: string;
  category: string;
  title: string;
  memo: string;
  amount: number; // 원 단위, 지출은 음수
};
