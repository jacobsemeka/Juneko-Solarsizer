import type { LoadSummary, ProjectModel } from "../types/projectTypes";

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

export function sizeInverter(project: ProjectModel, load: LoadSummary) {
  return round(load.peakDemandKw * project.technical.inverterSafetyFactor);
}

export function surgeMargin(load: LoadSummary, inverterKw: number) {
  return round(inverterKw / Math.max(load.surgeDemandKw, load.peakDemandKw, 1));
}
