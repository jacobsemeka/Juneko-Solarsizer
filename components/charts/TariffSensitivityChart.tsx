"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function TariffSensitivityChart({ requiredTariff }: { requiredTariff: number }) {
  const data = [
    { caseName: "Grant -20%", tariff: requiredTariff * 0.82 },
    { caseName: "Base", tariff: requiredTariff },
    { caseName: "Diesel +20%", tariff: requiredTariff * 1.12 },
    { caseName: "Collection -10%", tariff: requiredTariff * 1.11 }
  ];
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="caseName" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} unit=" NGN/kWh" />
        <Tooltip />
        <Bar dataKey="tariff" fill="#efb429" name="Required tariff" />
      </BarChart>
    </ResponsiveContainer>
  );
}

