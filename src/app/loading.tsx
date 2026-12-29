import { Brand } from "@/components/layout/brand";
import { LoadingPanel } from "@/components/ui/loading";

export default function Loading() {
  return <div className="app-content mx-auto max-w-[1200px] pb-8 md:pt-8 xl:px-12">
    <div className="flex h-16 items-center"><Brand/></div>
    <div className="flex flex-col gap-6 pt-2"><LoadingPanel toolbar/></div>
  </div>;
}
