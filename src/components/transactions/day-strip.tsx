import { calendarMonth } from "@/lib/calendar";
import type { Transaction } from "@/types/transaction";

type Props = {
  month: string;
  today: string;
  selected: string;
  calendar: boolean;
  transactions: Transaction[];
  onSelect: (value: string) => void;
};

export function DayStrip({ month, today, selected, calendar, transactions, onSelect }: Props) {
  const { start, days } = calendarMonth(month + "-01");
  const offset = Math.max(0, Math.min(days.length - 7, Number(selected.slice(-2)) - 4));
  const dates = calendar ? days : days.slice(offset, offset + 7);
  const marked = new Set(transactions.map(row => row.date));
  const weekdays = Array.from("일월화수목금토");
  return <div className="mx-auto grid max-w-2xl grid-cols-7 gap-y-1 text-center">
    {calendar && weekdays.map(label => <span key={label} className="hint py-1">{label}</span>)}
    {dates.map((day, i) => <button key={day} style={calendar && i === 0 ? { gridColumnStart: start + 1 } : undefined}
      className="mx-auto flex min-h-11 w-full max-w-14 flex-col items-center justify-center gap-1 rounded-2xl py-1.5 text-base font-semibold enabled:hover:bg-hover disabled:opacity-30 aria-pressed:bg-foreground aria-pressed:text-card aria-pressed:enabled:hover:bg-foreground"
      aria-label={day + (marked.has(day) ? " 거래 있음" : "")} aria-current={day === today ? "date" : undefined}
      disabled={day > today} aria-pressed={day === selected} onClick={() => onSelect(day)}>
      {!calendar && <span className="text-xs font-medium opacity-80">{weekdays[(start + offset + i) % 7]}</span>}
      {Number(day.slice(-2))}
      <span className={"size-1 rounded-full " + (!marked.has(day) ? "invisible" : day === selected ? "bg-current" : "bg-primary")}/>
    </button>)}
  </div>;
}
