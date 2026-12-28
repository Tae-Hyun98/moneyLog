"use client";

import { createContext, useContext, type ComponentProps } from "react";

export type TransactionTarget = { id?: string; month?: string; date?: string };
export const OpenTransaction = createContext<((target: TransactionTarget) => void) | null>(null);
export const CloseTransaction = createContext<(() => void) | null>(null);

export function TransactionTrigger({ target = {}, ...props }: { target?: TransactionTarget } & ComponentProps<"button">) {
  const open = useContext(OpenTransaction);
  return <button {...props} type="button" aria-haspopup="dialog" onClick={() => open?.(target)}/>;
}
