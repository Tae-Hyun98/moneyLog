import { BudgetPanel } from "@/components/budget/panel";
import { Card } from "@/components/ui/card";
import { SignedAmount } from "@/components/ui/signed-amount";
import { won } from "@/lib/money";

export function Summary({ month, income, expense, children }: {
  month: string; income: number; expense: number; children: React.ReactNode;
}) {
  return (
    <Card className="sm:p-7">
      <BudgetPanel month={month} spent={expense} />
      {children}
      <dl className="mt-5 grid gap-3 border-t pt-5 lg:grid-cols-3 lg:gap-6">
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-muted-foreground">수입</dt>
          <dd className="break-all text-lg font-semibold">
            <SignedAmount value={income} />
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-muted-foreground">지출</dt>
          <dd className="text-lg font-semibold">
            <SignedAmount value={-expense || 0} />
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-muted-foreground">순수입</dt>
          <dd
            className={`text-lg font-semibold ${
              income < expense ? "text-expense" : ""
            }`}
          >
            {won(income - expense)}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
