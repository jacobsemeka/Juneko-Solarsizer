"use client";

import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from "recharts";
import type { OptimizationCandidate } from "@/lib/engines/optimizationEngine";
import { formatMoney } from "@/lib/formatters";

export function OptimizationTradeoffChart({ data }: { data: OptimizationCandidate[] }) {
  const chartData = data.slice(0, 24).map((candidate) => ({
    name: `#${candidate.rank}`,
    lcoe: candidate.lcoe,
    renewable: candidate.renewableFraction,
    capex: candidate.capex / 1_000_000,
    diesel: candidate.dieselLitres
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ScatterChart>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="renewable" name="Renewable fraction" unit="%" tick={{ fontSize: 11 }} />
        <YAxis dataKey="lcoe" name="LCOE" unit=" NGN/kWh" tick={{ fontSize: 11 }} />
        <ZAxis dataKey="capex" range={[80, 520]} name="CAPEX" unit="m" />
        <Tooltip cursor={{ strokeDasharray: "3 3" }} formatter={(value, name) => name === "capex" ? formatMoney(Number(value) * 1_000_000) : value} />
        <Scatter data={chartData} fill="#0d6b45" name="Candidate" />
      </ScatterChart>
    </ResponsiveContainer>
  );
}
