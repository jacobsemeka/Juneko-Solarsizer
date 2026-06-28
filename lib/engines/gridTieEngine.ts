import { calculateLoadSummary } from "./loadEngine";
import { calculateFinancials } from "./financialEngine";
import type { ProjectModel, SizingResult, Warning } from "../types/projectTypes";
import { runGridTieScenarioEngine } from "./scenarios/gridTie";

export function runGridTieScenario(project?: ProjectModel, zeroExport = true) {
  if (!project) return runGridTieScenarioEngine();

  const load = calculateLoadSummary(project.loads);
  const engineResult = runGridTieScenarioEngine({
    annualConsumptionKwh: load.annualEnergyDemandKwh,
    monthlyBill: (load.annualEnergyDemandKwh * project.financial.targetTariffPerKwh) / 12,
    tariffPerKwh: project.financial.targetTariffPerKwh,
    demandChargePerKw: 0,
    exportTariffPerKwh: project.financial.targetTariffPerKwh * 0.35,
    zeroExport,
    roofAreaM2: Math.max(1000, load.peakDemandKw * 10),
    roofTiltDeg: 10,
    roofOrientation: "south",
    moduleType: "topcon",
    moduleEfficiency: 0.215,
    dcAcRatio: project.technical.inverterSafetyFactor,
    inverterEfficiency: 1 - project.technical.distributionLosses,
    connectionLimitKw: load.peakDemandKw,
    sizingMode: "recommended"
  });

  const sizing: SizingResult = engineResult.sizing;
  const financial = calculateFinancials(project, load, sizing);
  const warnings: Warning[] = engineResult.warnings;
  return { load, sizing, financial, warnings };
}
