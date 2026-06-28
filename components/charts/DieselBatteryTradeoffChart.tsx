"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { OptimizationCandidate } from "@/lib/engines/optimizationEngine";

export function DieselBatteryTradeoffChart({ data }: { data: OptimizationCandidate[] }) {
  const chartData = data.slice(0, 8).map((candidate) => ({
    rank: `#${candidate.rank}`,
    battery: candidate.sizing.batteryNominalKwh,
    diesel: candidate.dieselLitres
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="rank" tick={{ fontSize: 11 }} />
        <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
        <Tooltip />
        <Bar yAxisId="left" dataKey="battery" fill="#1769aa" name="Battery kWh" />
        <Bar yAxisId="right" dataKey="diesel" fill="#c64a36" name="Diesel L/year" />
      </BarChart>
    </ResponsiveContainer>
  );
}
