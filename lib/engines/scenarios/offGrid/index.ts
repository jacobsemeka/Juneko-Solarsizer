import { calculateLoadSummary } from "@/lib/engines/loadEngine";
import { defaultOffGridInput } from "./defaults";
import { buildOffGridProject } from "./model";
import { offGridChartPayload } from "./charts";
import { dispatchOffGridSystem } from "./dispatch";
import { calculateOffGridFinancials } from "./financial";
import { optimizeOffGridSystem } from "./optimization";
import { offGridReport } from "./reports";
import { sizeOffGridSystem } from "./sizing";
import { offGridWarnings } from "./warnings";
import type { DispatchResult } from "@/lib/types";
import type { ScenarioEngineResult } from "../types";
import type { OffGridInput } from "./types";

export type { OffGridInput } from "./types";
export { defaultOffGridInput, buildOffGridProject };

export type OffGridScenarioResult = ScenarioEngineResult<{
  dispatch: DispatchResult;
  autonomyHours: number;
  dieselOnlyAnnualCost: number;
  dieselOnlySavings: number;
}>;

export function runOffGridScenarioEngine(inputs: OffGridInput = defaultOffGridInput): OffGridScenarioResult {
  const project = buildOffGridProject(inputs);
  const load = calculateLoadSummary(project.loads);
  const sizing = sizeOffGridSystem(project, load);
  const dispatch = dispatchOffGridSystem(project, load, sizing);
  const financial = calculateOffGridFinancials(project, inputs, load, sizing, dispatch);
  const warnings = offGridWarnings(project, inputs, load, sizing, dispatch, financial);
  const autonomyHours = inputs.autonomyDays * 24;
  return {
    project,
    load,
    sizing,
    dispatch,
    financial,
    optimization: optimizeOffGridSystem(sizing, dispatch),
    warnings,
    charts: offGridChartPayload(load, dispatch),
    report: offGridReport(project, sizing, dispatch, financial, autonomyHours),
    autonomyHours,
    dieselOnlyAnnualCost: financial.dieselOnlyAnnualCost,
    dieselOnlySavings: financial.dieselOnlySavings
  };
}
