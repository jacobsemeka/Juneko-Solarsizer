import { sampleProject } from "@/lib/sampleProject";
import type { HybridInput } from "./types";

export const defaultHybridInput: HybridInput = {
  dailyLoadKwh: sampleProject.loads.reduce((sum, load) => sum + load.quantity * load.powerKw * load.hoursPerDay, 0),
  peakLoadKw: 180,
  gridHoursPerDay: 12,
  gridTariffPerKwh: 260,
  importLimitKw: 120,
  exportAllowed: false,
  exportTariffPerKwh: 120,
  zeroExport: true,
  backupHours: 8,
  batteryChemistry: "lfp",
  depthOfDischarge: 0.8,
  batteryEfficiency: 0.92,
  reserveSoc: 0.15,
  batteryReplacementYear: 8,
  cRate: 0.5,
  generatorEnabled: true,
  generatorSizeKva: 160,
  fuelConsumption: sampleProject.financial.generatorFuelConsumptionLitrePerKwh,
  dieselPricePerLitre: sampleProject.financial.dieselPricePerLitre,
  generatorMaintenancePerKwh: 45,
  generatorMinLoading: 0.3,
  performanceRatio: sampleProject.technical.performanceRatio,
  degradationPercent: 0.5,
  dcAcRatio: 1.25,
  targetReliability: 98,
  dispatchStrategy: "pv-first"
};
