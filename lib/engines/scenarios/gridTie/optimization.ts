import type { ScenarioOptimizationResult } from "../types";
import type { GridTieSizingOptionSet } from "./types";

export function optimizeGridTieSizing(sizingOptions: GridTieSizingOptionSet, selectedPvKwp: number): ScenarioOptimizationResult {
  return {
    summary: "Recommended PV size balances bill offset, roof utilization, interconnection limit and zero-export curtailment.",
    objective: "Maximize annual bill savings while respecting roof and grid interconnection constraints.",
    score: Math.round(Math.min(100, (selectedPvKwp / Math.max(sizingOptions.recommended, 1)) * 92)),
    candidates: [
      { option: "Conservative", pvKwp: sizingOptions.conservative },
      { option: "Recommended", pvKwp: sizingOptions.recommended },
      { option: "Maximum", pvKwp: sizingOptions.maximum }
    ]
  };
}
