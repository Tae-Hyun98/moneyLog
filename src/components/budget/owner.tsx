"use client";

import { createContext } from "react";
import type { BudgetSource } from "@/lib/supabase/budgets";

export const BudgetOwner = createContext<BudgetSource | null>(null);
