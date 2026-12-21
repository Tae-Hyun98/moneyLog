const pad = (value: number) => String(value).padStart(2, "0");

export function validMonth(value: unknown): value is string {
  return typeof value === "string" && /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export function monthLink(path: string, month: string) {
  return path + "?month=" + month;
}

// 서버에서 받은 한국 날짜를 UTC 자정으로 고정해 기기 시간대와 무관하게 계산합니다.
export function calendarMonth(iso: string) {
  const month = iso.slice(0, 7);
  const first = new Date(month + "-01T00:00:00Z");
  const last = new Date(first);
  last.setUTCMonth(first.getUTCMonth() + 1, 0);
  return {
    start: first.getUTCDay(),
    days: Array.from({ length: last.getUTCDate() }, (_, i) => month + "-" + pad(i + 1)),
    months: Array.from({ length: 12 }, (_, i) => month.slice(0, 5) + pad(i + 1)),
  };
}

export function moveDate(iso: string, months: number, days = 0) {
  const date = new Date(iso + "T00:00:00Z");
  if (months) {
    const day = date.getUTCDate();
    date.setUTCMonth(date.getUTCMonth() + months + 1, 0);
    date.setUTCDate(Math.min(day, date.getUTCDate()));
  }
  date.setUTCDate(date.getUTCDate() + days);
  if (date.getUTCFullYear() < 1 || date.getUTCFullYear() > 9999) return iso;
  return date.toISOString().slice(0, 10);
}
