import type { BatteryChemistry } from "@/lib/types";

export type HybridDispatchStrategy = "pv-first" | "battery-first" | "peak-shaving" | "backup-priority" | "diesel-reduction";

export type HybridInput = {
  dailyLoadKwh: number;
  peakLoadKw: number;
  gridHoursPerDay: number;
  gridTariffPerKwh: number;
  importLimitKw: number;
  exportAllowed: boolean;
  exportTariffPerKwh: number;
  zeroExport: boolean;
  backupHours: number;
  batteryChemistry: BatteryChemistry;
  depthOfDischarge: number;
  batteryEfficiency: number;
  reserveSoc: number;
  batteryReplacementYear: number;
  cRate: number;
  generatorEnabled: boolean;
  generatorSizeKva: number;
  fuelConsumption: number;
  dieselPricePerLitre: number;
  generatorMaintenancePerKwh: number;
  generatorMinLoading: number;
  performanceRatio: number;
  degradationPercent: number;
  dcAcRatio: number;
  targetReliability: 95 | 97 | 98 | 99 | 99.5;
  dispatchStrategy: HybridDispatchStrategy;
};
