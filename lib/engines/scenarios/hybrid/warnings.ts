import { validateFinancial } from "@/lib/engines/validationEngine";
import type { DispatchResult, FinancialResult, LoadSummary, ProjectModel, SizingResult, Warning } from "@/lib/types";
import type { HybridInput } from "./types";

export function hybridWarnings(project: ProjectModel, inputs: HybridInput, load: LoadSummary, sizing: SizingResult, dispatch: DispatchResult, financial: FinancialResult): Warning[] {
  const gridReductionPercent = Math.max(0, 100 - (dispatch.gridImportKwh / Math.max(load.annualEnergyDemandKwh, 1)) * 100);
  return [
    ...(inputs.gridHoursPerDay < 4 ? [{ severity: "critical" as const, message: "Grid availability is very low; this case behaves closer to off-grid." }] : []),
    ...(inputs.zeroExport && dispatch.curtailedKwh > sizing.pvAnnualGenerationKwh * 0.18 ? [{ severity: "warning" as const, message: "Zero-export curtailment is high; reduce PV size or increase daytime load shifting." }] : []),
    ...(sizing.batteryUsableKwh < load.nighttimeLoadKwh * 0.4 ? [{ severity: "warning" as const, message: "Battery autonomy may be too low for evening outage coverage." }] : []),
    ...(inputs.generatorEnabled && sizing.generatorKva < load.peakDemandKw / project.technical.powerFactor * 0.5 ? [{ severity: "warning" as const, message: "Generator is small relative to critical peak load." }] : []),
    ...(dispatch.reliability < inputs.targetReliability ? [{ severity: "critical" as const, message: "Hybrid dispatch reliability is below the target reliability." }] : []),
    ...(gridReductionPercent < 20 ? [{ severity: "info" as const, message: "Grid import reduction is modest; consider larger PV or higher battery power." }] : []),
    ...validateFinancial(project, financial)
  ];
}
