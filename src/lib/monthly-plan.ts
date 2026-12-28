export type FixedExpense = { id?: string; title: string; amount: number; day?: number; month?: string };
export const planKey = "moneylog:demo:monthly-plan:v1";
export type MonthlyPlan = {
  gross: number;
  exempt: number;
  income_tax: number | null;
  local_tax: number | null;
  other: number;
  expenses: FixedExpense[];
};

export const emptyPlan: MonthlyPlan = {
  gross: 0, exempt: 0, income_tax: null, local_tax: null, other: 0, expenses: [],
};

export function validAmount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 999_999_999_999;
}

// 2026년 하반기 일반 직장인 추정치. 각 보험료는 10원 미만을 버립니다.
function premium(base: number, numerator: number, denominator: number) {
  return Math.floor(base * numerator / (denominator * 10)) * 10;
}

export function calculatePlan(plan: MonthlyPlan) {
  const base = plan.gross - plan.exempt;
  const pensionBase = Math.min(6_590_000, Math.max(410_000, Math.floor(base / 1000) * 1000));
  const pension = base > 0 ? premium(pensionBase, 475, 10000) : 0;
  const health = base > 0 ? Math.min(4_591_740, Math.max(10_080, premium(base, 3595, 100000))) : 0;
  const care = premium(health, 9448, 71900);
  const employment = premium(base, 9, 1000);
  const insurance = pension + health + care + employment;
  const deductions = insurance + (plan.income_tax ?? 0) + (plan.local_tax ?? 0) + plan.other;
  const net = plan.gross - deductions;
  const fixed = plan.expenses.filter(item => !item.month).reduce((sum, item) => sum - item.amount, 0);
  return { pension, health, care, employment, insurance, deductions, net, fixed, remaining: net - fixed };
}

export function expenseError(expenses: FixedExpense[]): string | null {
  if (!Array.isArray(expenses) || expenses.length > 100) return "고정비는 최대 100개까지 등록할 수 있습니다.";
  if (expenses.some(item => !item || typeof item.title !== "string" || !item.title.trim()
    || item.title.length > 50 || typeof item.amount !== "number" || item.amount >= 0 || !validAmount(-item.amount))) {
    return "고정비마다 항목명과 1원 이상의 금액을 입력해 주세요.";
  }
  if (expenses.some(item => item.month !== undefined && (typeof item.month !== "string" ||
    !/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(item.month)))) return "예정 지출의 적용 월을 확인해 주세요.";
  const ids = expenses.map(item => item.id).filter(id => id !== undefined);
  if (ids.some(id => typeof id !== "string" || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id))
    || new Set(ids).size !== ids.length) return "고정비 식별자가 올바르지 않습니다.";
  if (expenses.some(({ day }) => day !== undefined && (!Number.isInteger(day) || day < 1 || day > 31))) {
    return "결제일은 1일부터 31일 사이로 선택해 주세요.";
  }
  return null;
}

export function planError(plan: MonthlyPlan): string | null {
  if (!plan || !validAmount(plan.gross) || !validAmount(plan.exempt) || !validAmount(plan.other)
    || (plan.income_tax !== null && !validAmount(plan.income_tax))
    || (plan.local_tax !== null && !validAmount(plan.local_tax))) {
    return "금액은 12자리 이하의 원 단위 정수로 입력해 주세요.";
  }
  if (plan.exempt > plan.gross) return "비과세 금액은 세전 월급보다 클 수 없습니다.";
  const problem = expenseError(plan.expenses);
  if (problem) return problem;
  if (calculatePlan(plan).net < 0) return "공제액이 세전 월급보다 큽니다. 입력 금액을 확인해 주세요.";
  return null;
}
