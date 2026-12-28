export type Preferences = { daily: number | null; nickname: string };

export function readPreferences(data: Record<string, unknown>): Preferences {
  const daily = data?.wonsnap_daily;
  const nickname = data?.wonsnap_nickname;
  return {
    daily: typeof daily === "number" && Number.isSafeInteger(daily) && daily > 0 && daily <= 999_999_999_999 ? daily : null,
    nickname: typeof nickname === "string" ? nickname.trim().slice(0, 20) : "",
  };
}
