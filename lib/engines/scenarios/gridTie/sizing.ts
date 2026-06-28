import { gridConnectionLimitedPvCapacity, gridTieInverterCapacity } from "@/lib/engines/gridEngine";
import { annualPvGenerationWithLosses, getPeakSunHours, roofAreaForPv, roofLimitedPvCapacity, roofUtilizationPercent } from "@/lib/engines/pvEngine";
import type { SizingResult } from "@/lib/types";
import { round } from "../types";
import { buildGridTieProject, gridTieOrientationFactor, gridTieSizingMultiplier } from "./model";
import type { GridTieInput, GridTieSizingOptionSet } from "./types";

export type GridTieSizingMeta = {
  orientationFactor: number;
  roofMaxKwp: number;
  connectionMaxKwp: number;
  roofRequiredM2: number;
  roofUtilization: number;
  sizingOptions: GridTieSizingOptionSet;
};

export function sizeGridTieSystem(inputs: GridTieInput): { sizing: SizingResult; meta: GridTieSizingMeta } {
  const project = buildGridTieProject(inputs);
  const orientationFactor = gridTieOrientationFactor(inputs.roofOrientation, inputs.roofTiltDeg);
  const peakSunHours = getPeakSunHours(project);
  const basePvKwp = (inputs.annualConsumptionKwh / (peakSunHours * 365 * inputs.inverterEfficiency * orientationFactor)) * gridTieSizingMultiplier(inputs.sizingMode);
  const roofMaxKwp = roofLimitedPvCapacity(inputs.roofAreaM2, inputs.moduleEfficiency);
  const connectionMaxKwp = gridConnectionLimitedPvCapacity(inputs.connectionLimitKw, inputs.dcAcRatio);
  const pvKwp = round(Math.min(basePvKwp, roofMaxKwp, connectionMaxKwp));
  const inverterKw = gridTieInverterCapacity(pvKwp, inputs.dcAcRatio, inputs.connectionLimitKw);
  const pvAnnualGenerationKwh = annualPvGenerationWithLosses({
    pvKwp,
    peakSunHours,
    performanceRatio: project.technical.performanceRatio,
    orientationFactor,
    inverterEfficiency: inputs.inverterEfficiency
  });
  const daytimeLoadKwh = inputs.annualConsumptionKwh * 0.58;
  const selfConsumedKwh = Math.min(pvAnnualGenerationKwh, daytimeLoadKwh);
  const renewableFraction = Math.min(100, (selfConsumedKwh / Math.max(inputs.annualConsumptionKwh, 1)) * 100);
  const roofRequiredM2 = roofAreaForPv(pvKwp, inputs.moduleEfficiency);

  return {
    sizing: {
      peakSunHours,
      pvKwp,
      batteryUsableKwh: 0,
      batteryNominalKwh: 0,
      inverterKw,
      generatorKva: 0,
      pvAnnualGenerationKwh,
      batteryCyclesPerYear: 0,
      dieselRuntimeHoursPerYear: 0,
      renewableFraction: round(renewableFraction),
      excessEnergyKwh: 0,
      systemLossesKwh: round(pvAnnualGenerationKwh * (1 - inputs.inverterEfficiency)),
      reliabilityEstimate: 98
    },
    meta: {
      orientationFactor,
      roofMaxKwp: round(roofMaxKwp),
      connectionMaxKwp: round(connectionMaxKwp),
      roofRequiredM2: round(roofRequiredM2),
      roofUtilization: roofUtilizationPercent(roofRequiredM2, inputs.roofAreaM2),
      sizingOptions: {
        conservative: round(basePvKwp / gridTieSizingMultiplier(inputs.sizingMode) * 0.75),
        recommended: round(basePvKwp / gridTieSizingMultiplier(inputs.sizingMode)),
        maximum: round(Math.min(roofMaxKwp, connectionMaxKwp))
      }
    }
  };
}
