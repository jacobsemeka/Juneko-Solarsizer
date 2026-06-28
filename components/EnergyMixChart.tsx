"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

export function EnergyMixChart({ renewableFraction }: { renewableFraction: number }) {
  const data = [
    { name: "PV/Battery", value: renewableFraction },
    { name: "Diesel/Grid", value: Math.max(0, 100 - renewableFraction) }
  ];
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" outerRadius={92} label>
          <Cell fill="#0d6b45" />
          <Cell fill="#c64a36" />
        </Pie>
        <Tooltip formatter={(value) => `${Number(value).toFixed(1)}%`} />
      </PieChart>
    </ResponsiveContainer>
  );
}
