import { notFound } from "next/navigation";
import { Editor } from "@/components/transactions/editor";
import { transactions } from "@/lib/demo";

export default async function EditTransaction({ params }: { params: Promise<{ id:string }> }) {
  const { id } = await params;
  const item = transactions.find(t => t.id === id);
  if (!item) notFound();
  return <Editor item={item}/>;
}
