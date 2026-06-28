import type { DispatchResult, SizingResult } from "@/lib/types";
import type { ScenarioOptimizationResult } from "../types";
import { round } from "../types";

export function optimizeHybridSystem(sizing: SizingResult, dispatch: DispatchResult): ScenarioOptimizationResult {
  const curtailmentRatio = dispatch.curtailedKwh / Math.max(sizing.pvAnnualGenerationKwh, 1);
  const score = round(Math.max(0, Math.min(100, dispatch.reliability * 0.55 + sizing.renewableFraction * 0.35 - curtailmentRatio * 100 * 0.1)));
  return {
    objective: "Maximize renewable fraction while preserving backup reliability and limiting zero-export curtailment.",
    summary: curtailmentRatio > 0.2 ? "Battery or flexible load should be increased before adding more PV." : "PV, battery and backup dispatch are within the recommended hybrid operating band.",
    score,
    candidates: [
      { case: "Reliability", score: dispatch.reliability },
      { case: "Renewable fraction", score: sizing.renewableFraction },
      { case: "Curtailment", score: round(curtailmentRatio * 100) }
    ]
  };
}
