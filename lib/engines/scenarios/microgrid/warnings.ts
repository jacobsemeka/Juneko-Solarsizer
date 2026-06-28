import { validateEngineering, validateFinancial } from "@/lib/engines/validationEngine";
import type { DispatchResult, FinancialResult, LoadSummary, MicrogridNetworkResult, ProjectModel, SizingResult, Warning } from "@/lib/types";

export function microgridWarnings(project: ProjectModel, load: LoadSummary, sizing: SizingResult, dispatch: DispatchResult, network: MicrogridNetworkResult, financial: FinancialResult): Warning[] {
  return [
    ...validateEngineering(project, load, sizing),
    ...validateFinancial(project, financial),
    ...validateMicrogrid(project, load, sizing, dispatch, network, financial.npv, financial.paybackYears, financial.requiredTariff)
  ];
}

function validateMicrogrid(project: ProjectModel, load: LoadSummary, sizing: SizingResult, dispatch: DispatchResult, network: MicrogridNetworkResult, npv: number, paybackYears: number, requiredTariff: number): Warning[] {
  const warnings: Warning[] = [];
  const acceptableUnmet = project.technical.acceptableUnmetLoadPercent ?? 1;
  if (sizing.generatorKva < load.peakDemandKw / project.technical.powerFactor) warnings.push({ severity: "critical", message: "Generator is undersized for full microgrid peak load support." });
  if (sizing.generatorKva > (load.peakDemandKw / project.technical.powerFactor) * 1.8) warnings.push({ severity: "warning", message: "Generator appears oversized and may operate below healthy loading." });
  if ((dispatch.unmetLoadKwh / Math.max(load.annualEnergyDemandKwh, 1)) * 100 > acceptableUnmet) warnings.push({ severity: "critical", message: "Unmet load exceeds the acceptable reliability threshold." });
  if (network.transformerLoadingPercent > 85) warnings.push({ severity: "warning", message: "Transformer loading is above 85%; increase transformer capacity or count." });
  if (network.transformerLoadingPercent < 25 && network.totalTransformerCapacityKva > 0) warnings.push({ severity: "info", message: "Transformer capacity may be oversized for the diversified peak." });
  if (!project.microgrid?.exportAllowed && dispatch.gridExportKwh > 0) warnings.push({ severity: "warning", message: "Export energy is present but export is not allowed." });
  if (!project.microgrid?.exportAllowed && sizing.excessEnergyKwh > load.annualEnergyDemandKwh * 0.2) warnings.push({ severity: "warning", message: "Export is not allowed and curtailment is high." });
  if (project.microgrid?.minRenewablePercent && dispatch.renewableFraction < project.microgrid.minRenewablePercent) warnings.push({ severity: "warning", message: "Renewable fraction is below the selected optimization constraint." });
  if (project.microgrid?.maxDieselPercent !== undefined) {
    const dieselPercent = (dispatch.generatorKwh / Math.max(load.annualEnergyDemandKwh, 1)) * 100;
    if (dieselPercent > project.microgrid.maxDieselPercent) warnings.push({ severity: "warning", message: "Generator energy exceeds the selected maximum diesel constraint." });
  }
  if (project.microgrid?.minReliabilityPercent && dispatch.reliability < project.microgrid.minReliabilityPercent) warnings.push({ severity: "critical", message: "Reliability is below the selected optimization constraint." });
  if (project.microgrid?.maxTariffPerKwh && requiredTariff > project.microgrid.maxTariffPerKwh) warnings.push({ severity: "warning", message: "Required tariff exceeds the selected maximum tariff constraint." });
  if (sizing.pvKwp * 7 > 10000) warnings.push({ severity: "warning", message: "Indicative PV land/roof area exceeds 10,000 m2; confirm available land or roof area." });
  if (npv < 0) warnings.push({ severity: "critical", message: "Negative NPV indicates tariff, subsidy, grant or anchor customer assumptions need review." });
  if (paybackYears > project.financial.projectLifetimeYears * 0.65) warnings.push({ severity: "warning", message: "Long payback period relative to microgrid asset life." });
  return warnings;
}
