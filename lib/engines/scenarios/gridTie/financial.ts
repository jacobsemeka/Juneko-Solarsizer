import { calculateFinancials } from "@/lib/engines/financialEngine";
import type { FinancialResult, LoadSummary, ProjectModel, SizingResult } from "@/lib/types";
import { round } from "../types";
import type { GridTieDispatch } from "./dispatch";
import type { GridTieInput } from "./types";

export type GridTieFinancials = {
  financial: FinancialResult;
  annualSavings: number;
  exportRevenue: number;
  co2SavingsTonnes: number;
};

export function calculateGridTieFinancials(project: ProjectModel, inputs: GridTieInput, load: LoadSummary, sizing: SizingResult, dispatch: GridTieDispatch): GridTieFinancials {
  const exportRevenue = dispatch.exportEnergyKwh * inputs.exportTariffPerKwh;
  const annualSavings = dispatch.selfConsumedKwh * inputs.tariffPerKwh + exportRevenue;
  const financial = calculateFinancials(
    { ...project, financial: { ...project.financial, targetTariffPerKwh: inputs.tariffPerKwh, anchorCustomerRevenue: exportRevenue } },
    load,
    { ...sizing, excessEnergyKwh: dispatch.curtailedKwh }
  );
  return {
    financial,
    annualSavings: round(annualSavings),
    exportRevenue: round(exportRevenue),
    co2SavingsTonnes: round((dispatch.selfConsumedKwh * 0.65) / 1000)
  };
}
