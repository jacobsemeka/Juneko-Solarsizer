import type { DispatchResult, SizingResult } from "@/lib/types";
import type { ScenarioOptimizationResult } from "../types";

export function optimizeOffGridSystem(sizing: SizingResult, dispatch: DispatchResult): ScenarioOptimizationResult {
  return {
    summary: "Off-grid design prioritizes autonomy, reliability and diesel minimization under worst-month solar assumptions.",
    objective: "Minimize unmet load and diesel runtime while maintaining battery autonomy.",
    score: Math.round(Math.min(100, dispatch.reliability * 0.65 + sizing.renewableFraction * 0.35)),
    candidates: [
      { option: "Selected", pvKwp: sizing.pvKwp, batteryKwh: sizing.batteryNominalKwh, dieselLitres: dispatch.dieselLitres }
    ]
  };
}
