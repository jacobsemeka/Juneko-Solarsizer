import { sizeBattery } from "@/lib/engines/batteryEngine";
import { sizeGenerator } from "@/lib/engines/generatorEngine";
import { sizeInverter } from "@/lib/engines/inverterEngine";
import { annualPvGeneration, getPeakSunHours, sizePvArray } from "@/lib/engines/pvEngine";
import type { LoadSummary, ProjectModel, SizingResult } from "@/lib/types";
import { round } from "../types";

export function sizeMicrogridSystem(project: ProjectModel, load: LoadSummary): SizingResult {
  const reserveMultiplier = 1 + (project.technical.reserveMarginPercent ?? 20) / 100;
  const battery = sizeBattery(project, load);
  const pvKwp = round(sizePvArray(project, load, 1.15) * reserveMultiplier);
  const pvAnnualGenerationKwh = annualPvGeneration(project, pvKwp);
  const renewableFraction = Math.min(98, (pvAnnualGenerationKwh / Math.max(load.annualEnergyDemandKwh, 1)) * 100);
  return {
    peakSunHours: getPeakSunHours(project),
    pvKwp,
    batteryUsableKwh: battery.usableKwh,
    batteryNominalKwh: battery.nominalKwh,
    inverterKw: round(sizeInverter(project, load) * reserveMultiplier),
    generatorKva: project.technical.generatorEnabled === false ? 0 : round(sizeGenerator(project, load) * reserveMultiplier),
    pvAnnualGenerationKwh,
    batteryCyclesPerYear: 300,
    dieselRuntimeHoursPerYear: Math.max(0, round((100 - renewableFraction) * 36.5)),
    renewableFraction: round(renewableFraction),
    excessEnergyKwh: Math.max(0, pvAnnualGenerationKwh - load.annualEnergyDemandKwh),
    systemLossesKwh: round(pvAnnualGenerationKwh * project.technical.distributionLosses),
    reliabilityEstimate: Math.min(project.setup.targetReliability, 96)
  };
}
