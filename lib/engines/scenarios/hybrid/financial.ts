import { calculateFinancials } from "@/lib/engines/financialEngine";
import type { DispatchResult, FinancialResult, LoadSummary, ProjectModel, SizingResult } from "@/lib/types";
import { round } from "../types";
import type { HybridInput } from "./types";

export type HybridFinancialResult = FinancialResult & {
  gridOnlyCost: number;
  dieselOnlyCost: number;
  hybridEnergyCost: number;
  annualSavings: number;
  dieselSavings: number;
};

export function calculateHybridFinancials(project: ProjectModel, inputs: HybridInput, load: LoadSummary, sizing: SizingResult, dispatch: DispatchResult): HybridFinancialResult {
  const financial = calculateFinancials(project, load, sizing);
  const gridOnlyCost = load.annualEnergyDemandKwh * inputs.gridTariffPerKwh;
  const dieselOnlyCost = load.annualEnergyDemandKwh * inputs.fuelConsumption * inputs.dieselPricePerLitre;
  const hybridEnergyCost = dispatch.gridImportKwh * inputs.gridTariffPerKwh + financial.dieselCost;
  const annualSavings = Math.max(0, Math.min(gridOnlyCost, dieselOnlyCost) - hybridEnergyCost);
  const dieselSavings = Math.max(0, dieselOnlyCost - financial.dieselCost);
  return {
    ...financial,
    gridOnlyCost: round(gridOnlyCost),
    dieselOnlyCost: round(dieselOnlyCost),
    hybridEnergyCost: round(hybridEnergyCost),
    annualSavings: round(annualSavings),
    dieselSavings: round(dieselSavings)
  };
}
