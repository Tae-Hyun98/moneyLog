"use client";

import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { calendarMonth, moveDate } from "@/lib/calendar";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  today: string;
  value: string;
  onChange: (value: string) => void;
  mode?: "day" | "month";
  currentMonthOnly?: boolean;
  restrictFuture?: boolean;
  filter?: boolean;
  hideLabel?: boolean;
  startDate?: string;
  name?: string;
};

const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

export function DatePicker({ label, today, value, onChange, mode = "day", filter, currentMonthOnly, restrictFuture = false, name, hideLabel, startDate }: Props) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const focused = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const monthly = mode === "month";
  const bounded = !monthly || restrictFuture;
  const maximum = monthly ? today + "-01" : today;
  const minimum = currentMonthOnly ? today.slice(0, 7) + "-01" : "";
  const limit = (date: string) => date < minimum ? minimum : bounded && date > maximum ? maximum : date;
  const initial = monthly ? (value || today) + "-01" : limit(value || startDate || today);
  const [cursor, setCursor] = useState(initial);
  const [months, setMonths] = useState(monthly);
  const { start, days, months: periods } = calendarMonth(cursor);
  const year = cursor.slice(0, 4);
  const title = year + "년" + (months ? "" : " " + Number(cursor.slice(5, 7)) + "월");
  const step = months ? 12 : 1;
  const nextPage = moveDate(cursor, step);
  const pageLength = months ? 4 : 7;
  const canAdvance = nextPage !== cursor &&
    (!bounded || cursor.slice(0, pageLength) < today.slice(0, pageLength));

  useLayoutEffect(() => {
    const panel = popup.current;
    const button = trigger.current;
    if (!open || !panel || !button) return;
    const position = () => {
      const rect = button.getBoundingClientRect();
      const { clientWidth: width, clientHeight: height } = document.documentElement;
      panel.style.maxWidth = Math.max(0, width - 16) + "px";
      const above = rect.top - 16;
      const below = height - rect.bottom - 16;
      const centered = width < 480 || Math.max(above, below) < panel.offsetHeight;
      const left = Math.max(8, Math.min(rect.left, width - panel.offsetWidth - 8));
      const top = below >= panel.offsetHeight ? rect.bottom + 6 : rect.top - panel.offsetHeight - 6;
      panel.style.left = (centered ? (width - panel.offsetWidth) / 2 : left) + "px";
      panel.style.top = (centered ? (height - panel.offsetHeight) / 2 : top) + "px";
    };
    position();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [open, months, start, days.length]);

  useLayoutEffect(() => {
    if (open) focused.current?.focus({ preventScroll: true });
  }, [open, months, cursor]);

  function close() {
    popup.current?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
  }

  function choose(next: string) {
    if (next < minimum || (bounded && next > today)) return;
    if (!next && filter) {
      onChange("");
      close();
      return;
    }
    if (months && !monthly) {
      setCursor(next + "-01");
      setMonths(false);
      return;
    }
    onChange(next);
    close();
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const columns = months ? 3 : 7;
    const shifts: Record<string, number> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns,
    };
    const shift = shifts[event.key];
    if (event.key === "PageUp" || event.key === "PageDown") {
      if (event.key === "PageUp") setCursor(limit(moveDate(cursor, -step)));
      else if (canAdvance) setCursor(limit(nextPage));
    } else if (shift) {
      setCursor(limit(moveDate(cursor, months ? shift : 0, months ? 0 : shift)));
    } else return;
    event.preventDefault();
  }

  const display = monthly ? value.slice(0, 4) + "년 " + Number(value.slice(5)) + "월" : value.replaceAll("-", ".") || "전체 날짜";
  return <div className="grid min-w-0 gap-2">
    <label htmlFor={id} className={filter || hideLabel ? "sr-only" : undefined}>{label}</label>
    {name && <input type="hidden" name={name} value={value}/>}
    <button ref={trigger} id={id} type="button" popoverTarget={id + "-panel"}
      aria-controls={id + "-panel"} aria-expanded={open} aria-haspopup="dialog"
      aria-label={label + " " + display}
      className="date-trigger flex items-center justify-between gap-1.5 text-left disabled:opacity-60">
      <span className={cn("truncate", filter && "text-sm", !value && "text-muted-foreground")}>
        {display}
      </span>
      <CalendarDays size={17} aria-hidden className={cn("shrink-0", open ? "text-primary" : "text-muted-foreground")}/>
    </button>
    <div ref={popup} id={id + "-panel"} popover="auto" role="dialog" aria-label={label + " 선택"}
      onBeforeToggle={event => {
        if (event.newState === "open") {
          setCursor(initial);
          setMonths(monthly);
        }
      }}
      onToggle={event => setOpen(event.newState === "open")}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && event.relatedTarget !== trigger.current) {
          event.currentTarget.hidePopover();
        }
      }}
      className={cn("fixed inset-auto m-0 max-h-[calc(100dvh-1rem)] w-[22rem] overflow-y-auto overscroll-contain rounded-2xl border bg-card p-3 text-foreground shadow-xl shadow-black/15 dark:shadow-black/50",
        !open && "invisible")}>
      <div className="mb-2 flex items-center gap-1">
        <button type="button" className="icon" aria-label={months ? "이전 연도" : "이전 달"}
          disabled={currentMonthOnly || moveDate(cursor, -step) === cursor} onClick={() => setCursor(limit(moveDate(cursor, -step)))}>
          <ChevronLeft size={18}/>
        </button>
        <div className="flex flex-1 justify-center font-semibold" aria-live="polite">
          {monthly || currentMonthOnly ? title : <button type="button" className="flex items-center gap-1 rounded-lg px-2 py-2 hover:bg-hover"
            onClick={() => setMonths(!months)}>{title}<ChevronDown size={15} className={months ? "rotate-180" : ""}/></button>}
        </div>
        <button type="button" aria-label={months ? "다음 연도" : "다음 달"}
          disabled={!canAdvance} className="icon disabled:cursor-not-allowed disabled:opacity-35" onClick={() => setCursor(limit(nextPage))}>
          <ChevronRight size={18}/>
        </button>
      </div>
      {!months && <div className="mb-1 grid grid-cols-7 text-center text-xs text-muted-foreground" aria-hidden>
        {weekdays.map(day => <span key={day} className="py-1 first:text-expense last:text-primary">{day}</span>)}
      </div>}
      <div className={months ? "grid grid-cols-3 gap-2" : "grid grid-cols-7 gap-y-1"} onKeyDown={navigate}>
        {(months ? periods : days).map((key, i) => {
          const active = cursor.startsWith(key);
          const selected = value.startsWith(key);
          const current = today.startsWith(key);
          const text = Number(key.slice(-2)) + (months ? "월" : "");
          return <button type="button" key={key} ref={active ? focused : null} tabIndex={active ? 0 : -1}
            disabled={bounded && key > today}
            aria-label={key} aria-pressed={selected} aria-current={current ? "date" : undefined}
            style={!months && !i ? { gridColumnStart: start + 1 } : undefined}
            className={cn("relative mx-auto flex items-center justify-center font-medium",
              months ? "h-11 w-full rounded-lg" : "h-11 w-full max-w-11 md:h-10 md:max-w-10 rounded-full",
              !months && (i + start) % 7 === 0 && "text-expense",
              !months && (i + start) % 7 === 6 && "text-primary",
              "disabled:cursor-not-allowed disabled:text-muted-foreground disabled:opacity-40",
              selected ? "bg-[var(--button)] font-semibold text-[var(--button-text)]" : "enabled:hover:bg-hover",
              current && !selected && "ring-1 ring-primary ring-inset")}
            onClick={() => choose(key)}>{text}</button>;
        })}
      </div>
      <div className="mt-3 flex items-center gap-3 border-t pt-2">
        <button type="button" className="text-link px-2 py-2"
          onClick={() => { onChange(today); close(); }}>{monthly ? "이번 달" : "오늘"}</button>
        {filter && <button type="button" className="min-h-11 text-muted-foreground hover:text-foreground"
          onClick={() => choose("")}>날짜 해제</button>}
        <button type="button" className="icon ml-auto" aria-label="달력 닫기" onClick={close}><X size={17}/></button>
      </div>
    </div>
  </div>;
}
