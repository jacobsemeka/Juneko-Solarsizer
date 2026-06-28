import { validateFinancial, validateGridTieDesign } from "@/lib/engines/validationEngine";
import type { FinancialResult, ProjectModel, Warning } from "@/lib/types";
import type { GridTieDispatch } from "./dispatch";
import type { GridTieSizingMeta } from "./sizing";
import type { GridTieInput } from "./types";

export function gridTieWarnings(project: ProjectModel, inputs: GridTieInput, meta: GridTieSizingMeta, dispatch: GridTieDispatch, pvAnnualGenerationKwh: number, financial: FinancialResult): Warning[] {
  return [
    ...validateGridTieDesign({
      roofUtilization: meta.roofUtilization,
      connectionMaxKwp: meta.connectionMaxKwp,
      recommendedPvKwp: meta.sizingOptions.recommended,
      curtailedKwh: dispatch.curtailedKwh,
      annualConsumptionKwh: inputs.annualConsumptionKwh,
      selfConsumption: dispatch.selfConsumption,
      pvAnnualGenerationKwh
    }),
    ...validateFinancial(project, financial)
  ];
}
