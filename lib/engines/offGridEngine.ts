import type { ProjectModel } from "../types/projectTypes";
import { runOffGridScenarioEngine } from "./scenarios/offGrid";

export function runOffGridScenario(project?: ProjectModel) {
  if (!project) return runOffGridScenarioEngine();
  const householdLoad = project.loads.find((load) => load.id === "households");
  return runOffGridScenarioEngine({
    households: householdLoad?.quantity ?? 250,
    householdKwhDay: householdLoad ? householdLoad.powerKw * householdLoad.hoursPerDay : 1.26,
    productiveKwhDay: project.loads.filter((load) => !load.critical && load.id !== "households").reduce((sum, load) => sum + load.quantity * load.powerKw * load.hoursPerDay, 0),
    criticalKwhDay: project.loads.filter((load) => load.critical).reduce((sum, load) => sum + load.quantity * load.powerKw * load.hoursPerDay, 210),
    loadGrowthPercent: (project.financial.demandGrowthPercent ?? 0.03) * 100,
    autonomyDays: Math.max(project.technical.autonomyDays, 1.5),
    acceptableUnmetLoadPercent: project.technical.acceptableUnmetLoadPercent ?? 1,
    worstMonthSafetyFactor: 1.3,
    surgeMultiplier: 1.8,
    batteryChemistry: project.technical.batteryChemistry ?? "lfp",
    depthOfDischarge: project.technical.depthOfDischarge,
    reserveSoc: project.technical.reserveSoc ?? 0.15,
    batteryEfficiency: project.technical.batteryEfficiency ?? 0.92,
    batteryLifetimeYears: 10,
    batteryReplacementYear: project.financial.batteryReplacementYear,
    generatorAutoStartSoc: project.technical.reserveSoc ?? 0.15,
    generatorStopSoc: 0.8,
    generatorMinLoading: project.technical.generatorMinLoading ?? 0.3,
    generatorMaximumRuntimeHoursYear: 900,
    dieselPricePerLitre: project.financial.dieselPricePerLitre,
    fuelConsumption: project.financial.generatorFuelConsumptionLitrePerKwh,
    fuelEscalationPercent: 8,
    maintenanceIntervalHours: 250,
    targetReliability: project.setup.targetReliability
  });
}
