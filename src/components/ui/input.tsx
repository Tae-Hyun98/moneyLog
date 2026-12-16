import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input data-slot="input" className={cn("h-11 w-full rounded-lg border bg-card px-3 text-base shadow-xs md:text-sm", className)} {...props} />;
}
