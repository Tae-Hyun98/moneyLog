export type Transaction = {
  id: string;
  date: string;
  category: string;
  title: string;
  fixed_expense_id?: string | null;
  memo: string;
  amount: number; // 원 단위, 지출은 음수
};
