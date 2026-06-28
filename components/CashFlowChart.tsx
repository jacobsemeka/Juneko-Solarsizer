"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMoney } from "@/lib/formatters";

export function CashFlowChart({ data }: { data: Array<{ year: number; cashFlow: number; cumulative: number }> }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data.filter((item) => item.year > 0)}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="year" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip formatter={(value) => formatMoney(Number(value))} />
        <Bar dataKey="cashFlow" fill="#1769aa" />
      </BarChart>
    </ResponsiveContainer>
  );
}
