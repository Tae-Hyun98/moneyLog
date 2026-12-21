"use client";

import { Check, ChevronDown } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  hideLabel?: boolean;
  options: { value: string; label: string }[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
};

export function Select({ label, hideLabel, options, value, defaultValue, onChange, name, disabled }: Props) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [internal, setInternal] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = Math.max(0, options.findIndex(option => option.value === (value ?? internal)));
  const current = options[selected];

  // 팝오버를 최상위 레이어에 띄워 예산 다이얼로그의 스크롤 영역 밖에서도 표시합니다.
  useLayoutEffect(() => {
    const list = menu.current;
    const button = trigger.current;
    if (!open || !list || !button) return;
    function position() {
      if (!list || !button) return;
      const rect = button.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom - 14;
      const above = rect.top - 14;
      list.style.width = rect.width + "px";
      const height = Math.min(288, list.scrollHeight + 2);
      const up = below < height && above > below;
      list.style.maxHeight = Math.min(288, Math.max(0, up ? above : below)) + "px";
      list.style.left = rect.left + "px";
      list.style.top = (up ? rect.top - list.offsetHeight - 6 : rect.bottom + 6) + "px";
    }
    position();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [open, options.length]);

  useLayoutEffect(() => {
    if (open) menu.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    menu.current?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
    setInternal(option.value);
    onChange?.(option.value);
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    const key = event.key;
    if (key === "Tab") {
      menu.current?.hidePopover();
      return;
    }
    if (open && (key === "Enter" || key === " ")) {
      event.preventDefault();
      choose(active);
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return;
    event.preventDefault();
    if (!open) menu.current?.showPopover();
    const last = options.length - 1;
    const next = active + (key === "ArrowDown" ? 1 : -1);
    setActive(key === "Home" ? 0 : key === "End" ? last : open ? Math.max(0, Math.min(last, next)) : selected);
  }

  return <div className="grid min-w-0 gap-2">
    <label htmlFor={id} className={hideLabel ? "sr-only" : undefined}>{label}</label>
    {name && <input type="hidden" name={name} value={current?.value ?? ""} disabled={disabled}/>}
    <button id={id} ref={trigger} type="button" role="combobox" disabled={disabled || !current}
      popoverTarget={id + "-list"} aria-expanded={open} aria-controls={id + "-list"}
      aria-activedescendant={open ? id + "-" + active : undefined}
      onKeyDown={navigate}
      className="flex items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:opacity-60">
      <span className="truncate">{current?.label}</span>
      <ChevronDown aria-hidden size={17} className={cn("shrink-0 text-muted-foreground motion-safe:transition-transform", open && "rotate-180 text-primary")}/>
    </button>
    <div id={id + "-list"} ref={menu} popover="auto" role="listbox" aria-label={label}
      onBeforeToggle={event => { if (event.newState === "open") setActive(selected); }}
      onToggle={event => setOpen(event.newState === "open")}
      className={cn("fixed inset-auto m-0 overflow-y-auto overscroll-contain rounded-xl border bg-card p-1 text-foreground shadow-lg shadow-black/10 dark:shadow-black/40",
        !open && "invisible")}>
      {options.map((option, index) => (
        <div key={option.value} id={id + "-" + index} role="option" aria-selected={selected === index}
          onPointerMove={event => { if (event.pointerType === "mouse") setActive(index); }}
          onMouseDown={event => event.preventDefault()} onClick={() => choose(index)}
          className={cn("flex min-h-11 cursor-pointer items-center justify-between gap-1 rounded-lg px-2.5 py-2 text-sm md:min-h-9",
            active === index && "bg-hover", selected === index && "font-semibold text-primary",
            selected === index && active === index && "bg-accent")}>
          <span className="break-all">{option.label}</span>
          {selected === index && <Check aria-hidden size={16} strokeWidth={2.5} className="shrink-0"/>}
        </div>
      ))}
    </div>
  </div>;
}
