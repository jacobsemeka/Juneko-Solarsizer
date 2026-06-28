import { sampleProject } from "@/lib/sampleProject";
import { getSolarProfile } from "@/lib/solar/nigeriaSolarDatabase";
import type { ProjectModel } from "@/lib/types";
import type { OffGridInput } from "./types";

export function buildOffGridProject(inputs: OffGridInput): ProjectModel {
  const solar = getSolarProfile(sampleProject.setup.state);
  const householdHours = 7;
  const productiveHours = 8;
  const criticalHours = 18;
  return {
    ...sampleProject,
    setup: {
      ...sampleProject.setup,
      gridAvailability: "off-grid",
      targetReliability: inputs.targetReliability,
      peakSunHoursOverride: Number((solar.peakSunHours / inputs.worstMonthSafetyFactor).toFixed(2))
    },
    loads: [
      {
        id: "households",
        label: "Households",
        quantity: inputs.households,
        powerKw: inputs.householdKwhDay / householdHours,
        hoursPerDay: householdHours,
        daytimePercent: 35,
        nighttimePercent: 65,
        startupSurgeMultiplier: 1.1
      },
      {
        id: "productive-loads",
        label: "Productive loads",
        quantity: 1,
        powerKw: inputs.productiveKwhDay / productiveHours,
        hoursPerDay: productiveHours,
        daytimePercent: 85,
        nighttimePercent: 15,
        startupSurgeMultiplier: inputs.surgeMultiplier
      },
      {
        id: "critical-loads",
        label: "Critical loads",
        quantity: 1,
        powerKw: inputs.criticalKwhDay / criticalHours,
        hoursPerDay: criticalHours,
        daytimePercent: 50,
        nighttimePercent: 50,
        startupSurgeMultiplier: 1.4,
        critical: true
      }
    ],
    technical: {
      ...sampleProject.technical,
      autonomyDays: inputs.autonomyDays,
      acceptableUnmetLoadPercent: inputs.acceptableUnmetLoadPercent,
      depthOfDischarge: inputs.depthOfDischarge,
      reserveSoc: inputs.reserveSoc,
      batteryEfficiency: inputs.batteryEfficiency,
      batteryChemistry: inputs.batteryChemistry,
      generatorMinLoading: inputs.generatorMinLoading,
      inverterSafetyFactor: Math.max(sampleProject.technical.inverterSafetyFactor, inputs.surgeMultiplier * 0.75),
      reserveMarginPercent: Math.round((inputs.worstMonthSafetyFactor - 1) * 100)
    },
    financial: {
      ...sampleProject.financial,
      dieselPricePerLitre: inputs.dieselPricePerLitre,
      generatorFuelConsumptionLitrePerKwh: inputs.fuelConsumption,
      demandGrowthPercent: inputs.loadGrowthPercent / 100,
      batteryReplacementYear: inputs.batteryReplacementYear
    },
    microgrid: {
      ...sampleProject.microgrid!,
      gridMode: "isolated",
      gridImportLimitKw: 0,
      gridExportLimitKw: 0,
      exportAllowed: false
    }
  };
}
