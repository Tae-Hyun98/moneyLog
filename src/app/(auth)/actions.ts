"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { rememberedUntil } from "@/lib/supabase/session-cookies";
import { authClient, masterAccount, setRemembered } from "@/lib/supabase/server";

type State = { error?: string; username?: string };

export async function authenticate(_previous: State, form: FormData): Promise<State> {
  const username = String(form.get("username") ?? "").trim();
  const master = await masterAccount();
  const password = form.get("password");
  const invalid = { username, error: "아이디 또는 비밀번호를 확인해 주세요." };
  if (!master || username !== master.username || typeof password !== "string" ||
      (master.local ? password !== master.local.password : password.length < 12)) {
    return invalid;
  }

  const until = rememberedUntil(form.get("remember") === "on");
  const client = await authClient(true, until);
  if (!client) return invalid;
  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: master.email,
      password: master.local?.authPassword ?? password,
    });
    if (error || !data.session) return invalid;
    if (data.user.id !== master.uid) {
      await client.auth.signOut({ scope: "local" });
      return invalid;
    }
  } catch {
    return { username, error: "인증 서비스에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요." };
  }
  await setRemembered(until);
  revalidatePath("/", "layout");
  redirect("/dashborad");
}
