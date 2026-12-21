import { BudgetPanel } from "@/components/budget/panel";
import { Card } from "@/components/ui/card";
import { SignedAmount } from "@/components/ui/signed-amount";
import { won } from "@/lib/money";

export function Summary({ today, month, currentMonth, income, expense, children }: {
  today: string; month: string; currentMonth: string; income: number; expense: number; children: React.ReactNode;
}) {
  return (
    <Card className="rounded-2xl sm:p-7 [--income:var(--primary)]">
      <div className={children ? "grid gap-5 lg:grid-cols-[1.5fr_1fr] lg:gap-0" : ""}>
        <div className={children ? "min-w-0 lg:pr-10" : ""}>
          <BudgetPanel today={today} month={month} currentMonth={currentMonth} spent={expense} />
        </div>
        {children}
      </div>
      <dl className="mt-6 grid gap-4 border-t pt-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:*:block sm:*:px-6 sm:[&>div:first-child]:pl-0 sm:[&>div:last-child]:pr-0">
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-muted-foreground">수입</dt>
          <dd className="break-all text-base font-semibold sm:mt-1 sm:text-[22px]">
            <SignedAmount value={income} />
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-muted-foreground">지출</dt>
          <dd className="break-all text-base font-semibold sm:mt-1 sm:text-[22px]">
            <SignedAmount value={-expense || 0} />
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-muted-foreground">순수입</dt>
          <dd
            className={`break-all text-base font-semibold sm:mt-1 sm:text-[22px] ${
              income < expense ? "text-expense" : ""
            }`}
          >
            {income > expense ? "+" : ""}{won(income - expense)}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
