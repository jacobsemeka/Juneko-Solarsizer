"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { HourlyPoint } from "@/lib/types";

export function BatterySocChart({ data }: { data: HourlyPoint[] }) {
  const chartData = data.map((point) => ({
    hour: point.label,
    soc: point.batterySocKwh ?? 0,
    charge: point.batteryChargeKw ?? 0,
    discharge: point.batteryDischargeKw ?? 0
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} unit=" kWh" />
        <Tooltip />
        <Area type="monotone" dataKey="soc" stroke="#1769aa" fill="#1769aa" fillOpacity={0.24} name="Battery SOC" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
