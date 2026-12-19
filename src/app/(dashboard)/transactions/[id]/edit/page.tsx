import { Ledger } from "@/components/transactions/ledger";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Ledger view="edit" id={(await params).id}/>;
}
