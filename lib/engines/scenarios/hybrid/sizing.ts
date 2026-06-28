import { sizeBattery } from "@/lib/engines/batteryEngine";
import { sizeGenerator } from "@/lib/engines/generatorEngine";
import { sizeInverter } from "@/lib/engines/inverterEngine";
import { annualPvGeneration, getPeakSunHours, sizePvArray } from "@/lib/engines/pvEngine";
import type { LoadSummary, ProjectModel, SizingResult } from "@/lib/types";
import { round } from "../types";
import type { HybridInput } from "./types";

export function sizeHybridSystem(project: ProjectModel, inputs: HybridInput, load: LoadSummary): SizingResult {
  const outageCoverage = Math.max(0.35, 1 - inputs.gridHoursPerDay / 24);
  const reserveMultiplier = 1 + (project.technical.reserveMarginPercent ?? 20) / 100;
  const battery = sizeBattery(project, {
    ...load,
    nighttimeLoadKwh: Math.max(load.nighttimeLoadKwh, load.dailyEnergyKwh * outageCoverage)
  });
  const pvKwp = round(sizePvArray(project, load, 0.85 + outageCoverage) * reserveMultiplier);
  const pvAnnualGenerationKwh = annualPvGeneration(project, pvKwp);
  const renewableFraction = Math.min(98, (pvAnnualGenerationKwh / Math.max(load.annualEnergyDemandKwh, 1)) * 100);
  const generatorBase = inputs.generatorEnabled ? Math.max(inputs.generatorSizeKva, sizeGenerator(project, load) * outageCoverage) : 0;
  return {
    peakSunHours: getPeakSunHours(project),
    pvKwp,
    batteryUsableKwh: battery.usableKwh,
    batteryNominalKwh: battery.nominalKwh,
    inverterKw: round(Math.max(sizeInverter(project, load), inputs.peakLoadKw) * reserveMultiplier),
    generatorKva: round(generatorBase),
    pvAnnualGenerationKwh,
    batteryCyclesPerYear: Math.round(180 + outageCoverage * 140),
    dieselRuntimeHoursPerYear: round(Math.max(0, (100 - renewableFraction) * 24 * outageCoverage)),
    renewableFraction: round(renewableFraction),
    excessEnergyKwh: Math.max(0, pvAnnualGenerationKwh - load.annualEnergyDemandKwh),
    systemLossesKwh: round(pvAnnualGenerationKwh * project.technical.distributionLosses),
    reliabilityEstimate: Math.min(project.setup.targetReliability, 96 + inputs.backupHours / 12)
  };
}
