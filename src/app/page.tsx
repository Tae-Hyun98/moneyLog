import { DashboardHome, dashboardMetadata } from "@/components/dashboard/home";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Introduction } from "@/components/layout/introduction";
import type { LedgerPageProps } from "@/components/transactions/ledger";
import { introductionMetadata } from "@/lib/metadata";
import { authConfig } from "@/lib/supabase/config";
import { currentUser } from "@/lib/supabase/server";

async function showIntroduction() {
  return !!authConfig() && !(await currentUser());
}

export async function generateMetadata() {
  return await showIntroduction() ? introductionMetadata() : dashboardMetadata;
}

export default async function Page({ searchParams }: LedgerPageProps) {
  if (await showIntroduction()) return <Introduction/>;
  return <DashboardShell><DashboardHome searchParams={searchParams}/></DashboardShell>;
}
