import type { DispatchResult, MicrogridNetworkResult, SizingResult } from "@/lib/types";
import type { ScenarioOptimizationResult } from "../types";
import { round } from "../types";

export function optimizeMicrogridSystem(sizing: SizingResult, dispatch: DispatchResult, network: MicrogridNetworkResult): ScenarioOptimizationResult {
  const networkScore = Math.max(0, 100 - Math.abs(network.transformerLoadingPercent - 65));
  const score = round(Math.min(100, dispatch.reliability * 0.45 + sizing.renewableFraction * 0.35 + networkScore * 0.2));
  return {
    objective: "Balance reliability, renewable fraction, diesel exposure and distribution network loading.",
    summary: network.transformerLoadingPercent > 85 ? "Transformer capacity should be increased before final design." : "Microgrid sizing and network loading are inside the planning band.",
    score,
    candidates: [
      { case: "Reliability", score: dispatch.reliability },
      { case: "Renewable fraction", score: sizing.renewableFraction },
      { case: "Transformer loading", score: network.transformerLoadingPercent }
    ]
  };
}
