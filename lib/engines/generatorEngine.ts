import type { LoadSummary, ProjectModel } from "../types/projectTypes";

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

export function sizeGenerator(project: ProjectModel, load: LoadSummary, criticalLoadShare = 0.72) {
  const criticalPeakLoadKw = load.peakDemandKw * criticalLoadShare;
  return round(criticalPeakLoadKw / project.technical.powerFactor);
}

export function dieselConsumptionLitres(energyKwh: number, litresPerKwh: number) {
  return round(energyKwh * litresPerKwh);
}

export function generatorLoadingPercent(generatorKva: number, loadKw: number, powerFactor: number) {
  return round((loadKw / Math.max(generatorKva * powerFactor, 1)) * 100);
}
