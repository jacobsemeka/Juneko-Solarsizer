import { getSolarProfile } from "../solar/nigeriaSolarDatabase";
import type { LoadSummary, ProjectModel } from "../types/projectTypes";

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

export function getPeakSunHours(project: ProjectModel) {
  return project.setup.peakSunHoursOverride ?? getSolarProfile(project.setup.state).peakSunHours;
}

export function sizePvArray(project: ProjectModel, load: LoadSummary, oversizeFactor = 1) {
  const peakSunHours = getPeakSunHours(project);
  const loadWithLosses = load.dailyEnergyKwh / (1 - project.technical.distributionLosses);
  const pvKwp = (loadWithLosses / (peakSunHours * project.technical.performanceRatio)) * oversizeFactor;
  return round(pvKwp);
}

export function annualPvGeneration(project: ProjectModel, pvKwp: number) {
  return round(pvKwp * getPeakSunHours(project) * 365 * project.technical.performanceRatio);
}

export function annualPvGenerationWithLosses({
  pvKwp,
  peakSunHours,
  performanceRatio,
  orientationFactor = 1,
  inverterEfficiency = 1
}: {
  pvKwp: number;
  peakSunHours: number;
  performanceRatio: number;
  orientationFactor?: number;
  inverterEfficiency?: number;
}) {
  return round(pvKwp * peakSunHours * 365 * performanceRatio * orientationFactor * inverterEfficiency);
}

export function roofLimitedPvCapacity(roofAreaM2: number, moduleEfficiency: number) {
  return round(Math.max(0, roofAreaM2) * Math.max(moduleEfficiency, 0));
}

export function roofAreaForPv(pvKwp: number, moduleEfficiency: number) {
  return round(pvKwp / Math.max(moduleEfficiency, 0.01));
}

export function roofUtilizationPercent(requiredAreaM2: number, availableAreaM2: number) {
  return round((requiredAreaM2 / Math.max(availableAreaM2, 1)) * 100);
}

export function estimateCurtailment(annualGenerationKwh: number, annualLoadKwh: number, exportAllowed = false) {
  const surplus = Math.max(0, annualGenerationKwh - annualLoadKwh);
  return exportAllowed ? 0 : round(surplus);
}
