"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { trend, won } from "@/lib/demo";
import { Card } from "@/components/ui/card";

export function Trend() {
  return <Card className="min-w-0">
    <h2>월별 지출 추이</h2>
    <p className="hint mt-1">최근 6개월 · 12월은 16일까지 집계</p>
    <div className="mt-5 h-56" role="img" aria-label={trend.map(t=>t.month+" "+won(t.amount)).join(", ")}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={trend} margin={{right:14,top:8}}>
          <defs><linearGradient id="spend" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#397cff" stopOpacity={0.32}/>
            <stop offset="100%" stopColor="#397cff" stopOpacity={0}/>
          </linearGradient></defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4"/>
          <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={12} stroke="var(--muted-foreground)" tickMargin={10}/>
          <YAxis width={48} tickFormatter={v=>v/10000+"만"} axisLine={false} tickLine={false} fontSize={11} stroke="var(--muted-foreground)"/>
          <Tooltip formatter={v=>won(Number(v))} contentStyle={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:12}}/>
          <Area name="지출" type="monotone" dataKey="amount" stroke="var(--primary)" strokeWidth={3} dot={{r:4,fill:"var(--card)"}} fill="url(#spend)"/>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </Card>;
}
