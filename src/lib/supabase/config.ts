export function authConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url && !key) return null;
  if (!url || !key?.startsWith("sb_publishable_") || !URL.canParse(url) ||
      new URL(url).protocol !== "https:") {
    throw new Error("Supabase 프로젝트 URL과 공개 키 설정을 확인하세요.");
  }
  return { url, key };
}
