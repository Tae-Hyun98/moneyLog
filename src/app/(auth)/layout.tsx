import { redirect } from "next/navigation";
import { currentUser } from "@/lib/supabase/server";
import { Brand } from "@/components/layout/brand";
import { ThemeButton } from "@/components/layout/theme";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await currentUser()) redirect("/dashborad");
  return <main className="grid min-h-dvh place-items-center p-4">
    <div className="w-full max-w-md">
      <div className="mb-6 flex justify-between"><Brand/><ThemeButton/></div>
      {children}
    </div>
  </main>;
}
