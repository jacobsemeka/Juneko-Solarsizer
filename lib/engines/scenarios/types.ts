import type { DispatchResult, FinancialResult, LoadSummary, ProjectModel, SizingResult, Warning } from "@/lib/types";

export type ScenarioOptimizationResult = {
  summary: string;
  objective: string;
  score: number;
  candidates?: Array<Record<string, number | string>>;
};

export type ScenarioChartPayload = Record<string, unknown>;

export type ScenarioReportPayload = {
  title: string;
  summary: string;
  sections: Array<{ title: string; rows: Array<{ label: string; value: string }> }>;
};

export type ScenarioEngineResult<TExtra extends Record<string, unknown> = Record<string, never>> = {
  project: ProjectModel;
  load: LoadSummary;
  sizing: SizingResult;
  dispatch?: DispatchResult;
  financial: FinancialResult;
  optimization: ScenarioOptimizationResult;
  warnings: Warning[];
  charts: ScenarioChartPayload;
  report: ScenarioReportPayload;
} & TExtra;

export const round = (value: number, digits = 2) => Number(value.toFixed(digits));
