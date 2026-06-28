"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function LoadProfileChart({ data }: { data: Array<{ hour: string; loadKw: number }> }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} unit=" kW" />
        <Tooltip />
        <Area type="monotone" dataKey="loadKw" stroke="#0d6b45" fill="#0d6b45" fillOpacity={0.2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
