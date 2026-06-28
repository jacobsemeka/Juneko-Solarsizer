import { sampleProject } from "@/lib/sampleProject";
import type { ProjectModel } from "@/lib/types";
import type { GridTieInput } from "./types";

export function buildGridTieProject(inputs: GridTieInput): ProjectModel {
  const dailyKwh = inputs.annualConsumptionKwh / 365;
  const hoursPerDay = 14;
  return {
    ...sampleProject,
    setup: { ...sampleProject.setup, gridAvailability: "grid-connected" },
    loads: [{
      id: "grid-site-load",
      label: "Grid-tie site load",
      quantity: 1,
      powerKw: dailyKwh / hoursPerDay,
      hoursPerDay,
      daytimePercent: 58,
      nighttimePercent: 42,
      startupSurgeMultiplier: 1.2
    }],
    technical: {
      ...sampleProject.technical,
      performanceRatio: sampleProject.technical.performanceRatio,
      distributionLosses: 1 - inputs.inverterEfficiency,
      inverterSafetyFactor: Math.max(1, inputs.dcAcRatio)
    },
    financial: {
      ...sampleProject.financial,
      targetTariffPerKwh: inputs.tariffPerKwh,
      distributionNetworkCost: 0,
      generatorCostPerKva: 0,
      batteryCostPerKwh: 0,
      annualOmPercent: 0.018,
      demandGrowthPercent: 0.01
    }
  };
}

export function gridTieOrientationFactor(orientation: GridTieInput["roofOrientation"], tilt: number) {
  const base = orientation === "south" ? 1 : orientation === "east-west" ? 0.92 : orientation === "flat" ? 0.88 : 0.72;
  const tiltPenalty = Math.min(0.08, Math.abs(tilt - 12) * 0.003);
  return Math.max(0.65, base - tiltPenalty);
}

export function gridTieSizingMultiplier(mode: GridTieInput["sizingMode"]) {
  if (mode === "conservative") return 0.75;
  if (mode === "maximum") return 1.35;
  return 1;
}
