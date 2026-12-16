import { cache } from "react";
import { connection } from "next/server";

export const getToday = cache(async () => {
  await connection();
  const iso = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
  const [year, month, day] = iso.split("-").map(Number);
  return { iso, month, day, label: `${year}년 ${month}월 ${day}일` };
});
