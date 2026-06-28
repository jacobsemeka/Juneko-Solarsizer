"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMoney } from "@/lib/formatters";

export function RevenueForecastChart({ data }: { data: Array<{ year: number; revenue: number; opex: number }> }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="year" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip formatter={(value) => formatMoney(Number(value))} />
        <Bar dataKey="revenue" fill="#0d6b45" name="Revenue" />
        <Bar dataKey="opex" fill="#c64a36" name="OPEX" />
      </BarChart>
    </ResponsiveContainer>
  );
}
