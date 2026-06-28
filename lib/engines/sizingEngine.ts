import { estimateBatteryCycles, sizeBattery } from "./batteryEngine";
import { sizeGenerator } from "./generatorEngine";
import { sizeInverter } from "./inverterEngine";
import { calculateLoadSummary } from "./loadEngine";
import { annualPvGeneration, estimateCurtailment, getPeakSunHours, sizePvArray } from "./pvEngine";
import { validateEngineering } from "./validationEngine";
import type { LoadSummary, ProjectModel, SizingResult } from "../types";

export { calculateLoadSummary } from "./loadEngine";

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

export function calculateSizing(project: ProjectModel, loadSummary: LoadSummary = calculateLoadSummary(project.loads)): SizingResult {
  const pvKwp = sizePvArray(project, loadSummary);
  const battery = sizeBattery(project, loadSummary);
  const inverterKw = sizeInverter(project, loadSummary);
  const generatorKva = sizeGenerator(project, loadSummary);
  const pvAnnualGenerationKwh = annualPvGeneration(project, pvKwp);
  const renewableFraction = Math.min(98, (pvAnnualGenerationKwh / Math.max(loadSummary.annualEnergyDemandKwh, 1)) * 100);

  return {
    peakSunHours: getPeakSunHours(project),
    pvKwp,
    batteryUsableKwh: battery.usableKwh,
    batteryNominalKwh: battery.nominalKwh,
    inverterKw,
    generatorKva,
    pvAnnualGenerationKwh,
    batteryCyclesPerYear: estimateBatteryCycles(loadSummary, battery.usableKwh),
    dieselRuntimeHoursPerYear: round(Math.max(0, (100 - renewableFraction) * 36.5)),
    renewableFraction: round(renewableFraction),
    excessEnergyKwh: estimateCurtailment(pvAnnualGenerationKwh, loadSummary.annualEnergyDemandKwh),
    systemLossesKwh: round(pvAnnualGenerationKwh * project.technical.distributionLosses),
    reliabilityEstimate: round(Math.min(project.setup.targetReliability, 92 + renewableFraction * 0.07 + project.technical.autonomyDays))
  };
}

export const engineeringWarnings = validateEngineering;

