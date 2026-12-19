export const won = (value: number) => value.toLocaleString("ko-KR") + "원";

export function usageLabel(spent: number, budget: number) {
  if (budget <= 0) return "미설정";
  const limit = BigInt(budget);
  const tenths = (BigInt(spent) * 1000n + limit / 2n) / limit;
  return `${tenths / 10n}.${tenths % 10n}%`;
}
