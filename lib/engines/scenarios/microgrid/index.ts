import { calculateLoadSummary } from "@/lib/engines/loadEngine";
import type { DispatchResult, MicrogridGrowthPoint, MicrogridNetworkResult, ProjectModel } from "@/lib/types";
import type { ScenarioEngineResult } from "../types";
import { microgridChartPayload } from "./charts";
import { dispatchMicrogridSystem } from "./dispatch";
import { calculateMicrogridFinancials } from "./financial";
import { applyMicrogridLosses, buildMicrogridGrowthForecast, calculateMicrogridNetwork } from "./network";
import { optimizeMicrogridSystem } from "./optimization";
import { microgridReport } from "./reports";
import { sizeMicrogridSystem } from "./sizing";
import { microgridWarnings } from "./warnings";

export { calculateMicrogridNetwork } from "./network";

export type MicrogridScenarioResult = ScenarioEngineResult<{
  dispatch: DispatchResult;
  network: MicrogridNetworkResult;
  growth: MicrogridGrowthPoint[];
}>;

export function runMicrogridScenario(project: ProjectModel): MicrogridScenarioResult {
  const baseLoad = calculateLoadSummary(project.loads);
  const network = calculateMicrogridNetwork(project, baseLoad);
  const load = applyMicrogridLosses(baseLoad, network.networkLossPercent);
  const sizing = sizeMicrogridSystem(project, load);
  const dispatch = dispatchMicrogridSystem(project, load, sizing);
  const financial = calculateMicrogridFinancials(project, load, sizing);
  const growth = buildMicrogridGrowthForecast(project, load, financial.annualRevenue);
  return {
    project,
    load,
    sizing,
    dispatch,
    financial,
    network,
    growth,
    optimization: optimizeMicrogridSystem(sizing, dispatch, network),
    warnings: microgridWarnings(project, load, sizing, dispatch, network, financial),
    charts: microgridChartPayload(load, dispatch, network, growth),
    report: microgridReport(project, sizing, dispatch, financial, network)
  };
}
