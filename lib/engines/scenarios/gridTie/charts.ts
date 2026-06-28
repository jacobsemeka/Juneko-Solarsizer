import type { LoadSummary, SizingResult } from "@/lib/types";
import { round } from "../types";

export function gridTieChartPayload(load: LoadSummary, sizing: SizingResult, annualGeneration: number) {
  return {
    monthlyGeneration: buildMonthlyGeneration(annualGeneration),
    loadVsPv: buildLoadVsPv(load, sizing)
  };
}

function buildMonthlyGeneration(annualGeneration: number) {
  const shape = [0.92, 0.95, 1.02, 1.05, 1.02, 0.94, 0.9, 0.93, 0.98, 1.05, 1.08, 1.06];
  const total = shape.reduce((sum, value) => sum + value, 0);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months.map((month, index) => ({ month, generation: round((annualGeneration * shape[index]) / total) }));
}

function buildLoadVsPv(load: LoadSummary, sizing: SizingResult) {
  return load.hourlyProfile.map((point) => ({
    hour: point.label,
    load: point.loadKw,
    pv: round(pvShape(point.hour) * sizing.pvKwp)
  }));
}

function pvShape(hour: number) {
  if (hour < 6 || hour > 18) return 0;
  const x = (hour - 6) / 12;
  return Math.sin(Math.PI * x);
}
