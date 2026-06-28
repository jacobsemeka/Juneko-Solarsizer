"use client";

import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MicrogridNetworkResult } from "@/lib/types";

export function TransformerLoadingChart({ network }: { network: MicrogridNetworkResult }) {
  const data = [
    {
      name: "Transformer bank",
      loading: network.transformerLoadingPercent,
      capacity: network.totalTransformerCapacityKva,
      diversifiedPeak: network.diversifiedPeakKw
    }
  ];
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} unit="%" />
        <Tooltip />
        <ReferenceLine y={85} stroke="#c64a36" strokeDasharray="4 4" label="85% planning limit" />
        <Bar dataKey="loading" fill="#1769aa" name="Loading %" />
      </BarChart>
    </ResponsiveContainer>
  );
}

