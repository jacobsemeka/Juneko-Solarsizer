import type { LoadSummary, ProjectModel } from "../types/projectTypes";

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

export function sizeBattery(project: ProjectModel, load: LoadSummary) {
  const autonomyHours = project.technical.autonomyDays * 24;
  const usableKwh = load.nighttimeLoadKwh + autonomyHours * load.averageHourlyLoadKw;
  const nominalKwh = usableKwh / project.technical.depthOfDischarge;
  return { usableKwh: round(usableKwh), nominalKwh: round(nominalKwh) };
}

export function estimateBatteryCycles(load: LoadSummary, usableKwh: number) {
  return round(Math.min(365, (load.nighttimeLoadKwh / Math.max(usableKwh, 1)) * 365));
}

export function estimateReplacementYear(cyclesPerYear: number, cycleLife = 4500) {
  return Math.max(1, Math.floor(cycleLife / Math.max(cyclesPerYear, 1)));
}
