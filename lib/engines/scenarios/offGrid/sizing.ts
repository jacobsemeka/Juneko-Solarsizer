import { sizeBattery } from "@/lib/engines/batteryEngine";
import { sizeGenerator } from "@/lib/engines/generatorEngine";
import { sizeInverter } from "@/lib/engines/inverterEngine";
import { annualPvGeneration, getPeakSunHours, sizePvArray } from "@/lib/engines/pvEngine";
import type { LoadSummary, ProjectModel, SizingResult } from "@/lib/types";
import { round } from "../types";

export function sizeOffGridSystem(project: ProjectModel, load: LoadSummary): SizingResult {
  const reserveMultiplier = 1 + (project.technical.reserveMarginPercent ?? 30) / 100;
  const battery = sizeBattery(project, load);
  const pvKwp = round(sizePvArray(project, load, 1.25) * reserveMultiplier);
  const pvAnnualGenerationKwh = annualPvGeneration(project, pvKwp);
  const renewableFraction = Math.min(99, (pvAnnualGenerationKwh / Math.max(load.annualEnergyDemandKwh, 1)) * 100);
  return {
    peakSunHours: getPeakSunHours(project),
    pvKwp,
    batteryUsableKwh: battery.usableKwh,
    batteryNominalKwh: battery.nominalKwh,
    inverterKw: round(sizeInverter(project, load) * reserveMultiplier),
    generatorKva: round(sizeGenerator(project, load) * reserveMultiplier),
    pvAnnualGenerationKwh,
    batteryCyclesPerYear: Math.round(365 / Math.max(project.technical.autonomyDays, 0.5)),
    dieselRuntimeHoursPerYear: round(Math.max(0, (100 - renewableFraction) * 42)),
    renewableFraction: round(renewableFraction),
    excessEnergyKwh: Math.max(0, pvAnnualGenerationKwh - load.annualEnergyDemandKwh),
    systemLossesKwh: round(pvAnnualGenerationKwh * project.technical.distributionLosses),
    reliabilityEstimate: Math.min(project.setup.targetReliability, 94 + project.technical.autonomyDays * 2)
  };
}
