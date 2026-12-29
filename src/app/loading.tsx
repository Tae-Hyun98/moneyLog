import { Brand } from "@/components/layout/brand";
import { LoadingPanel } from "@/components/ui/loading";

export default function Loading() {
  return <div className="app-content mx-auto max-w-[1200px] pb-8 md:pt-8 xl:px-12">
    <div className="flex h-16 items-center"><Brand/></div>
    <LoadingPanel/>
  </div>;
}
