"use client";

import { Bar, BarChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MicrogridGrowthPoint } from "@/lib/types";

export function VillageGrowthChart({ data }: { data: MicrogridGrowthPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="year" tick={{ fontSize: 11 }} />
        <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
        <Tooltip />
        <Bar yAxisId="left" dataKey="communityDemandKwh" fill="#0d6b45" name="Demand kWh/year" />
        <Line yAxisId="right" type="monotone" dataKey="customers" stroke="#1769aa" name="Customers" />
      </BarChart>
    </ResponsiveContainer>
  );
}

