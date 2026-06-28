"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { HourlyPoint } from "@/lib/types";

export function GeneratorRuntimeChart({ data }: { data: HourlyPoint[] }) {
  const chartData = data.map((point) => ({ hour: point.label, generator: point.generatorKw ?? 0, grid: point.gridImportKw ?? 0, unmet: point.unmetKw ?? 0 }));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} unit=" kW" />
        <Tooltip />
        <Bar dataKey="generator" stackId="backup" fill="#c64a36" name="Generator" />
        <Bar dataKey="grid" stackId="backup" fill="#64748b" name="Grid support" />
        <Bar dataKey="unmet" stackId="backup" fill="#111827" name="Unmet" />
      </BarChart>
    </ResponsiveContainer>
  );
}

