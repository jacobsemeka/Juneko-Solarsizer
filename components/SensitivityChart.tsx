"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function SensitivityChart({ data }: { data: Array<{ variable: string; low: number; high: number }> }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ left: 32 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis type="number" tick={{ fontSize: 11 }} />
        <YAxis type="category" dataKey="variable" tick={{ fontSize: 11 }} width={110} />
        <Tooltip />
        <Bar dataKey="low" fill="#efb429" name="Low case" />
        <Bar dataKey="high" fill="#0d6b45" name="High case" />
      </BarChart>
    </ResponsiveContainer>
  );
}
