"use server";

import { revalidatePath } from "next/cache";
import { authClient, currentUser } from "@/lib/supabase/server";
import { validEntry } from "@/lib/ledger";
import type { Transaction } from "@/types/transaction";

export async function changeTransaction(id: string | null, entry: Omit<Transaction, "id"> | null): Promise<string | null> {
  const client = await authClient(true);
  const user = await currentUser();
  if (!client || !user) return "로그인 상태를 확인해 주세요.";
  if (id !== null && (typeof id !== "string" || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id))) {
    return "거래 번호를 확인해 주세요.";
  }
  const table = client.from("transactions");
  let query;
  if (entry === null && id) {
    query = table.delete().eq("user_id", user.id).eq("id", id);
  } else {
    if (!validEntry(entry)) return "거래 입력값을 확인해 주세요.";
    const { date, title, amount, category, memo } = entry;
    const fields = { date, title: title.trim(), amount, category, memo };
    query = id
      ? table.update(fields).eq("user_id", user.id).eq("id", id)
      : table.insert(fields);
  }
  const { data, error } = await query.select("id").maybeSingle();
  if (error) return "거래를 저장하지 못했습니다. 연결 상태를 확인해 주세요.";
  if (!data) return "해당 거래가 없거나 변경 권한이 없습니다.";
  revalidatePath("/", "layout");
  return null;
}
