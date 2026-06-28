import type { FinancialResult, LoadSummary, ProjectModel, SizingResult, Warning } from "../types/projectTypes";

export function validateEngineering(project: ProjectModel, load: LoadSummary, sizing: SizingResult): Warning[] {
  const warnings: Warning[] = [];
  if (project.technical.autonomyDays * 24 < 8) warnings.push({ severity: "critical", message: "Battery autonomy is below 8 hours." });
  if (sizing.pvKwp * sizing.peakSunHours * project.technical.performanceRatio < load.dailyEnergyKwh) warnings.push({ severity: "critical", message: "PV size is too small for the daily load." });
  if (sizing.inverterKw < load.peakDemandKw) warnings.push({ severity: "critical", message: "Inverter size is below peak demand." });
  if (sizing.generatorKva < (load.peakDemandKw * 0.72) / project.technical.powerFactor) warnings.push({ severity: "warning", message: "Generator may be undersized for critical peak load." });
  if (sizing.renewableFraction < 50) warnings.push({ severity: "warning", message: "Renewable energy fraction is below 50%." });
  if (sizing.excessEnergyKwh > load.annualEnergyDemandKwh * 0.2) warnings.push({ severity: "info", message: "High curtailment suggests PV, battery or export settings should be optimized." });
  return warnings;
}

export function validateFinancial(project: ProjectModel, financial: FinancialResult): Warning[] {
  const warnings: Warning[] = [];
  if (financial.requiredTariff > 600) warnings.push({ severity: "warning", message: "Required tariff is above NGN600/kWh and may need subsidy, anchor loads or grant funding." });
  if (financial.npv < 0) warnings.push({ severity: "critical", message: "NPV is negative at the selected discount rate and replacement assumptions." });
  if (financial.paybackYears > project.financial.projectLifetimeYears * 0.7) warnings.push({ severity: "warning", message: "Payback period is long relative to project life." });
  return warnings;
}

export function validateGridTieDesign({
  roofUtilization,
  connectionMaxKwp,
  recommendedPvKwp,
  curtailedKwh,
  annualConsumptionKwh,
  selfConsumption,
  pvAnnualGenerationKwh
}: {
  roofUtilization: number;
  connectionMaxKwp: number;
  recommendedPvKwp: number;
  curtailedKwh: number;
  annualConsumptionKwh: number;
  selfConsumption: number;
  pvAnnualGenerationKwh: number;
}): Warning[] {
  const warnings: Warning[] = [];
  if (roofUtilization >= 99) warnings.push({ severity: "critical", message: "Insufficient roof area is limiting the selected PV size." });
  if (connectionMaxKwp <= recommendedPvKwp) warnings.push({ severity: "warning", message: "Connection limit is constraining inverter capacity." });
  if (curtailedKwh > annualConsumptionKwh * 0.15) warnings.push({ severity: "warning", message: "High curtailment under zero-export settings." });
  if (selfConsumption < 55) warnings.push({ severity: "warning", message: "Low self-consumption; consider a smaller PV size or load shifting." });
  if (pvAnnualGenerationKwh > annualConsumptionKwh * 1.35) warnings.push({ severity: "warning", message: "PV appears oversized relative to annual consumption." });
  return warnings;
}
