import { calculateFinancials } from "@/lib/engines/financialEngine";
import type { DispatchResult, FinancialResult, LoadSummary, ProjectModel, SizingResult } from "@/lib/types";
import { round } from "../types";
import type { OffGridInput } from "./types";

export function calculateOffGridFinancials(project: ProjectModel, inputs: OffGridInput, load: LoadSummary, sizing: SizingResult, dispatch: DispatchResult): FinancialResult & { dieselOnlyAnnualCost: number; dieselOnlySavings: number } {
  const financial = calculateFinancials(project, load, sizing);
  const fuelEscalation = inputs.fuelEscalationPercent / 100;
  const averageFuelEscalation = averageEscalationFactor(fuelEscalation, project.financial.projectLifetimeYears);
  const annualMaintenanceEvents = sizing.dieselRuntimeHoursPerYear / Math.max(inputs.maintenanceIntervalHours, 1);
  const maintenanceAllowance = annualMaintenanceEvents * Math.max(sizing.generatorKva, 1) * 3500;
  const escalatedDieselCost = financial.dieselCost * averageFuelEscalation;
  const adjustedAnnualOpex = financial.annualOpex - financial.dieselCost + escalatedDieselCost + maintenanceAllowance;
  const lifetimeEnergy = lifetimeEnergyDemand(load.annualEnergyDemandKwh, inputs.loadGrowthPercent / 100, project.financial.projectLifetimeYears);
  const adjustedLcoe = (financial.capex.total + adjustedAnnualOpex * project.financial.projectLifetimeYears + financial.batteryReplacementCost) / Math.max(lifetimeEnergy, 1);
  const adjustedRequiredTariff = (financial.capex.total / project.financial.projectLifetimeYears + adjustedAnnualOpex + financial.batteryReplacementCost / project.financial.projectLifetimeYears) / Math.max(load.annualEnergyDemandKwh * (project.financial.collectionEfficiency ?? 0.9), 1);
  const dieselOnlyAnnualCost = load.annualEnergyDemandKwh * inputs.fuelConsumption * inputs.dieselPricePerLitre * averageFuelEscalation;
  const dieselOnlySavings = Math.max(0, dieselOnlyAnnualCost - escalatedDieselCost);
  return {
    ...financial,
    annualOpex: round(adjustedAnnualOpex),
    dieselCost: round(escalatedDieselCost),
    lcoe: round(adjustedLcoe),
    requiredTariff: round(adjustedRequiredTariff),
    dieselOnlyAnnualCost: round(dieselOnlyAnnualCost),
    dieselOnlySavings: round(dieselOnlySavings)
  };
}

function averageEscalationFactor(rate: number, years: number) {
  if (years <= 0) return 1;
  return Array.from({ length: years }, (_, index) => (1 + rate) ** index).reduce((sum, item) => sum + item, 0) / years;
}

function lifetimeEnergyDemand(firstYear: number, growth: number, years: number) {
  return Array.from({ length: years }, (_, index) => firstYear * (1 + growth) ** index).reduce((sum, item) => item + sum, 0);
}
