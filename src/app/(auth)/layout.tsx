import { redirect } from "next/navigation";
import { currentUser } from "@/lib/supabase/server";
import { Brand } from "@/components/layout/brand";
import { ThemeButton } from "@/components/layout/theme";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await currentUser()) redirect("/dashborad");
  return <main className="grid min-h-dvh place-items-center p-4">
    <div className="w-full max-w-md rounded-[28px] bg-card p-3 sm:border sm:p-8 md:max-w-4xl">
      <div className="mb-5 flex items-center justify-between"><Brand/><ThemeButton/></div>
      {children}
    </div>
  </main>;
}
