"use client";

import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { HourlyPoint } from "@/lib/types";

export function DispatchStackChart({ data }: { data: HourlyPoint[] }) {
  const chartData = data.map((point) => ({
    hour: point.label,
    load: point.loadKw,
    pv: point.pvKw ?? 0,
    batteryCharge: point.batteryChargeKw ?? 0,
    batteryDischarge: point.batteryDischargeKw ?? 0,
    generator: point.generatorKw ?? 0,
    grid: point.gridImportKw ?? 0,
    curtailment: point.curtailedKw ?? 0
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} unit=" kW" />
        <Tooltip />
        <Legend />
        <Area type="monotone" dataKey="pv" stackId="supply" stroke="#0d6b45" fill="#0d6b45" fillOpacity={0.45} name="PV" />
        <Area type="monotone" dataKey="batteryCharge" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.16} name="Battery Charge" />
        <Area type="monotone" dataKey="batteryDischarge" stackId="supply" stroke="#1769aa" fill="#1769aa" fillOpacity={0.42} name="Battery Discharge" />
        <Area type="monotone" dataKey="generator" stackId="supply" stroke="#c64a36" fill="#c64a36" fillOpacity={0.38} name="Generator" />
        <Area type="monotone" dataKey="grid" stackId="supply" stroke="#64748b" fill="#64748b" fillOpacity={0.36} name="Grid" />
        <Area type="monotone" dataKey="load" stroke="#111827" fill="transparent" name="Load" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
