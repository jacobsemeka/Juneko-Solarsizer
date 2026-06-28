"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type MonthlyPerformancePoint = {
  month: string;
  pvGenerationMwh: number;
  loadMwh: number;
  gridImportMwh?: number;
  generatorMwh?: number;
};

export function MonthlyPerformanceChart({ data }: { data: MonthlyPerformancePoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} unit=" MWh" />
        <Tooltip formatter={(value) => `${Number(value).toFixed(1)} MWh`} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Bar dataKey="pvGenerationMwh" name="Monthly PV Generation" fill="#0d6b45" radius={[3, 3, 0, 0]} />
        <Bar dataKey="loadMwh" name="Monthly Load" fill="#1769aa" radius={[3, 3, 0, 0]} />
        <Bar dataKey="gridImportMwh" name="Grid Import" fill="#64748b" radius={[3, 3, 0, 0]} />
        <Bar dataKey="generatorMwh" name="Generator" fill="#c64a36" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
