import type { ComponentProps, FormEvent } from "react";
import { Input } from "./input";

function formatAmount(event: FormEvent<HTMLInputElement>) {
  const input = event.currentTarget;
  const raw = input.value;
  if (/[^0-9,]/.test(raw)) return;

  const digits = raw.replaceAll(",", "");
  const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (formatted === raw) return;

  // 쉼표가 추가되거나 사라져도 커서 앞의 숫자 개수를 유지합니다.
  const start = input.selectionStart ?? raw.length;
  const count = raw.slice(0, start).replaceAll(",", "").length;
  let caret = 0;
  for (let seen = 0; seen < count; caret++) {
    if (formatted[caret] !== ",") seen++;
  }
  if (formatted[caret] === "," && (event.nativeEvent as InputEvent).inputType === "deleteContentForward") {
    caret++;
  }
  input.value = formatted;
  input.setSelectionRange(caret, caret);
}

export function AmountInput(props: ComponentProps<"input">) {
  return <Input {...props} inputMode="numeric" onInput={formatAmount}/>;
}
