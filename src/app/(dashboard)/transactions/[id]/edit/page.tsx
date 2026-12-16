import { notFound } from "next/navigation";
import { Editor } from "@/components/transactions/editor";
import { transactionsFor } from "@/lib/demo";
import { getToday } from "@/lib/today";

export default async function EditTransaction({ params }: { params: Promise<{ id:string }> }) {
  const { id } = await params;
  const today = await getToday();
  const item = transactionsFor(today.iso).find(t => t.id === id);
  if (!item) notFound();
  return <Editor item={item}/>;
}
