import { calculateLoadSummary } from "@/lib/engines/loadEngine";
import { buildGridTieProject } from "./model";
import { gridTieChartPayload } from "./charts";
import { defaultGridTieInput } from "./defaults";
import { dispatchGridTieEnergy } from "./dispatch";
import { calculateGridTieFinancials } from "./financial";
import { optimizeGridTieSizing } from "./optimization";
import { gridTieReport } from "./reports";
import { sizeGridTieSystem } from "./sizing";
import { gridTieWarnings } from "./warnings";
import type { ScenarioEngineResult } from "../types";
import type { GridTieInput } from "./types";

export type { GridTieInput, GridTieSizingMode } from "./types";
export { defaultGridTieInput } from "./defaults";

export type GridTieScenarioResult = ScenarioEngineResult<{
  selfConsumption: number;
  selfSufficiency: number;
  exportEnergyKwh: number;
  curtailedKwh: number;
  annualSavings: number;
  exportRevenue: number;
  roofRequiredM2: number;
  roofUtilization: number;
  monthlyGeneration: Array<{ month: string; generation: number }>;
  loadVsPv: Array<{ hour: string; load: number; pv: number }>;
  sizingOptions: { conservative: number; recommended: number; maximum: number };
  co2SavingsTonnes: number;
}>;

export function runGridTieScenarioEngine(inputs: GridTieInput = defaultGridTieInput): GridTieScenarioResult {
  const project = buildGridTieProject(inputs);
  const load = calculateLoadSummary(project.loads);
  const { sizing, meta } = sizeGridTieSystem(inputs);
  const dispatch = dispatchGridTieEnergy(inputs, load, sizing);
  const finance = calculateGridTieFinancials(project, inputs, load, sizing, dispatch);
  const charts = gridTieChartPayload(load, sizing, sizing.pvAnnualGenerationKwh);
  const warnings = gridTieWarnings(project, inputs, meta, dispatch, sizing.pvAnnualGenerationKwh, finance.financial);
  const optimization = optimizeGridTieSizing(meta.sizingOptions, sizing.pvKwp);
  return {
    project,
    load,
    sizing: { ...sizing, excessEnergyKwh: dispatch.curtailedKwh },
    financial: finance.financial,
    optimization,
    warnings,
    charts,
    report: gridTieReport(project, sizing, dispatch, finance.financial, finance),
    selfConsumption: dispatch.selfConsumption,
    selfSufficiency: dispatch.selfSufficiency,
    exportEnergyKwh: dispatch.exportEnergyKwh,
    curtailedKwh: dispatch.curtailedKwh,
    annualSavings: finance.annualSavings,
    exportRevenue: finance.exportRevenue,
    roofRequiredM2: meta.roofRequiredM2,
    roofUtilization: meta.roofUtilization,
    monthlyGeneration: charts.monthlyGeneration as Array<{ month: string; generation: number }>,
    loadVsPv: charts.loadVsPv as Array<{ hour: string; load: number; pv: number }>,
    sizingOptions: meta.sizingOptions,
    co2SavingsTonnes: finance.co2SavingsTonnes
  };
}
