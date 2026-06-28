import { validateFinancial } from "@/lib/engines/validationEngine";
import type { DispatchResult, FinancialResult, LoadSummary, ProjectModel, SizingResult, Warning } from "@/lib/types";
import type { OffGridInput } from "./types";

export function offGridWarnings(project: ProjectModel, inputs: OffGridInput, load: LoadSummary, sizing: SizingResult, dispatch: DispatchResult, financial: FinancialResult): Warning[] {
  const unmetPercent = (dispatch.unmetLoadKwh / Math.max(load.annualEnergyDemandKwh, 1)) * 100;
  return [
    ...(inputs.autonomyDays < 1 ? [{ severity: "critical" as const, message: "Autonomy is below one day for an off-grid system." }] : []),
    ...(sizing.inverterKw < load.surgeDemandKw * 0.7 ? [{ severity: "critical" as const, message: "Inverter surge capacity may be insufficient for startup loads." }] : []),
    ...(sizing.batteryUsableKwh < load.nighttimeLoadKwh ? [{ severity: "critical" as const, message: "Battery usable capacity is below estimated night load." }] : []),
    ...(sizing.generatorKva > load.peakDemandKw * 2 ? [{ severity: "warning" as const, message: "Generator appears oversized for the off-grid peak load." }] : []),
    ...(sizing.dieselRuntimeHoursPerYear > inputs.generatorMaximumRuntimeHoursYear ? [{ severity: "warning" as const, message: "Generator runtime exceeds the maximum annual runtime assumption." }] : []),
    ...(inputs.batteryReplacementYear > inputs.batteryLifetimeYears ? [{ severity: "warning" as const, message: "Battery replacement year is later than the modeled battery lifetime." }] : []),
    ...(inputs.loadGrowthPercent > 8 ? [{ severity: "warning" as const, message: "High load growth may require staged PV and battery expansion." }] : []),
    ...(inputs.maintenanceIntervalHours < 150 ? [{ severity: "warning" as const, message: "Generator maintenance interval is very short; review OPEX assumptions." }] : []),
    ...(unmetPercent > inputs.acceptableUnmetLoadPercent ? [{ severity: "critical" as const, message: "Excessive unmet load relative to reliability target." }] : []),
    ...(dispatch.dieselLitres * inputs.dieselPricePerLitre > financial.annualOpex * 0.45 ? [{ severity: "warning" as const, message: "High diesel dependence; increase PV, battery or load shifting." }] : []),
    ...validateFinancial(project, financial)
  ];
}
