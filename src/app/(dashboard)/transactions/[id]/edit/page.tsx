import { pageMetadata } from "@/lib/metadata";
import { Ledger } from "@/components/transactions/ledger";

export const metadata = pageMetadata(
  "거래 수정",
  "저장한 거래의 날짜와 금액, 카테고리, 메모를 확인하고 수정하거나 삭제하세요.",
  "/transactions",
);

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Ledger view="edit" id={(await params).id}/>;
}
