import type { BatteryChemistry } from "@/lib/types";

export type OffGridInput = {
  households: number;
  householdKwhDay: number;
  productiveKwhDay: number;
  criticalKwhDay: number;
  loadGrowthPercent: number;
  autonomyDays: number;
  acceptableUnmetLoadPercent: number;
  worstMonthSafetyFactor: number;
  surgeMultiplier: number;
  batteryChemistry: BatteryChemistry;
  depthOfDischarge: number;
  reserveSoc: number;
  batteryEfficiency: number;
  batteryLifetimeYears: number;
  batteryReplacementYear: number;
  generatorAutoStartSoc: number;
  generatorStopSoc: number;
  generatorMinLoading: number;
  generatorMaximumRuntimeHoursYear: number;
  dieselPricePerLitre: number;
  fuelConsumption: number;
  fuelEscalationPercent: number;
  maintenanceIntervalHours: number;
  targetReliability: 95 | 97 | 98 | 99 | 99.5;
};
