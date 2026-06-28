"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

type EnergyFlowItem = {
  name: string;
  value: number;
  color: string;
};

export function EnergyFlowChart({ data }: { data: EnergyFlowItem[] }) {
  const visibleData = data.filter((item) => item.value > 0);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={visibleData}
          dataKey="value"
          nameKey="name"
          innerRadius={58}
          outerRadius={96}
          paddingAngle={2}
          stroke="#ffffff"
          strokeWidth={2}
        >
          {visibleData.map((item) => (
            <Cell key={item.name} fill={item.color} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => `${Number(value).toFixed(1)}%`} />
      </PieChart>
    </ResponsiveContainer>
  );
}
