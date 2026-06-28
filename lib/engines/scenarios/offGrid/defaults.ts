import { sampleProject } from "@/lib/sampleProject";
import type { OffGridInput } from "./types";

export const defaultOffGridInput: OffGridInput = {
  households: 250,
  householdKwhDay: 1.26,
  productiveKwhDay: 520,
  criticalKwhDay: 210,
  loadGrowthPercent: 3,
  autonomyDays: 1.5,
  acceptableUnmetLoadPercent: 1,
  worstMonthSafetyFactor: 1.3,
  surgeMultiplier: 1.8,
  batteryChemistry: "lfp",
  depthOfDischarge: 0.8,
  reserveSoc: 0.15,
  batteryEfficiency: 0.92,
  batteryLifetimeYears: 10,
  batteryReplacementYear: 10,
  generatorAutoStartSoc: 0.15,
  generatorStopSoc: 0.8,
  generatorMinLoading: 0.3,
  generatorMaximumRuntimeHoursYear: 900,
  dieselPricePerLitre: sampleProject.financial.dieselPricePerLitre,
  fuelConsumption: sampleProject.financial.generatorFuelConsumptionLitrePerKwh,
  fuelEscalationPercent: 8,
  maintenanceIntervalHours: 250,
  targetReliability: 98
};
