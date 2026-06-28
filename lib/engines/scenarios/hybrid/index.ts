import { calculateLoadSummary } from "@/lib/engines/loadEngine";
import type { DispatchResult, ProjectModel } from "@/lib/types";
import type { ScenarioEngineResult } from "../types";
import { hybridChartPayload } from "./charts";
import { defaultHybridInput } from "./defaults";
import { dispatchHybridSystem } from "./dispatch";
import { calculateHybridFinancials } from "./financial";
import { buildHybridInputFromProject, buildHybridProject } from "./model";
import { optimizeHybridSystem } from "./optimization";
import { hybridReport } from "./reports";
import { sizeHybridSystem } from "./sizing";
import { hybridWarnings } from "./warnings";
import type { HybridInput } from "./types";

export type { HybridInput } from "./types";
export { defaultHybridInput, buildHybridProject };

export type HybridScenarioResult = ScenarioEngineResult<{
  dispatch: DispatchResult;
  gridOnlyCost: number;
  dieselOnlyCost: number;
  hybridEnergyCost: number;
  annualSavings: number;
  gridReductionPercent: number;
  dieselSavings: number;
  selfConsumption: number;
  selfSufficiency: number;
}>;

export function runHybridScenarioEngine(inputs: HybridInput = defaultHybridInput): HybridScenarioResult {
  return runHybridProjectScenarioEngine(buildHybridProject(inputs), inputs);
}

export function runHybridProjectScenarioEngine(project: ProjectModel, inputs: HybridInput = buildHybridInputFromProject(project)): HybridScenarioResult {
  const load = calculateLoadSummary(project.loads);
  const sizing = sizeHybridSystem(project, inputs, load);
  const dispatch = dispatchHybridSystem(project, inputs, load, sizing);
  const financial = calculateHybridFinancials(project, inputs, load, sizing, dispatch);
  const gridReductionPercent = Math.max(0, 100 - (dispatch.gridImportKwh / Math.max(load.annualEnergyDemandKwh, 1)) * 100);
  const selfConsumption = Math.min(100, ((dispatch.pvServedKwh + dispatch.batteryServedKwh) / Math.max(sizing.pvAnnualGenerationKwh, 1)) * 100);
  const selfSufficiency = Math.min(100, ((dispatch.pvServedKwh + dispatch.batteryServedKwh) / Math.max(load.annualEnergyDemandKwh, 1)) * 100);
  return {
    project,
    load,
    sizing,
    dispatch,
    financial,
    optimization: optimizeHybridSystem(sizing, dispatch),
    warnings: hybridWarnings(project, inputs, load, sizing, dispatch, financial),
    charts: hybridChartPayload(load, dispatch),
    report: hybridReport(project, sizing, dispatch, financial),
    gridOnlyCost: financial.gridOnlyCost,
    dieselOnlyCost: financial.dieselOnlyCost,
    hybridEnergyCost: financial.hybridEnergyCost,
    annualSavings: financial.annualSavings,
    gridReductionPercent,
    dieselSavings: financial.dieselSavings,
    selfConsumption,
    selfSufficiency
  };
}
