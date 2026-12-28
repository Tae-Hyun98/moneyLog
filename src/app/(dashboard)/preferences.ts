"use server";

import { revalidatePath } from "next/cache";
import { authClient, currentUser } from "@/lib/supabase/server";
import { readPreferences, type Preferences } from "@/lib/preferences";

export async function savePreference(key: keyof Preferences, value: number | string | null) {
  const user = await currentUser();
  const client = await authClient(true);
  if (!user || !client) return "다시 로그인해 주세요.";
  if (key !== "daily" && key !== "nickname") return "올바른 설정을 선택해 주세요.";
  const data = { ["wonsnap_" + key]: value };
  if (!(key === "daily" && value === null) && (!value || readPreferences(data)[key] !== value)) return "입력값을 확인해 주세요.";
  // 사용자 설정만 갱신합니다. 권한 판단은 항상 기존 계정 UID로 합니다.
  const { error } = await client.auth.updateUser({ data });
  if (error) return "설정을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";
  revalidatePath("/", "layout");
  return null;
}
