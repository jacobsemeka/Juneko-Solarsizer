import { sampleProject } from "@/lib/sampleProject";
import type { ProjectModel } from "@/lib/types";
import type { HybridInput } from "./types";

export function buildHybridProject(inputs: HybridInput): ProjectModel {
  const activeExport = inputs.exportAllowed && !inputs.zeroExport;
  const designHours = 16;
  const loadPowerKw = inputs.dailyLoadKwh / designHours;
  return {
    ...sampleProject,
    setup: {
      ...sampleProject.setup,
      gridAvailability: "weak-grid",
      targetReliability: inputs.targetReliability
    },
    loads: [
      {
        id: "hybrid-site-load",
        label: "Hybrid site load",
        quantity: 1,
        powerKw: loadPowerKw,
        hoursPerDay: designHours,
        daytimePercent: 58,
        nighttimePercent: 42,
        startupSurgeMultiplier: Math.max(1, inputs.peakLoadKw / Math.max(loadPowerKw, 1)),
        critical: true
      }
    ],
    technical: {
      ...sampleProject.technical,
      autonomyDays: inputs.backupHours / 24,
      performanceRatio: inputs.performanceRatio * (1 - inputs.degradationPercent / 100),
      depthOfDischarge: inputs.depthOfDischarge,
      batteryEfficiency: inputs.batteryEfficiency,
      reserveSoc: inputs.reserveSoc,
      batteryChemistry: inputs.batteryChemistry,
      generatorMinLoading: inputs.generatorMinLoading,
      inverterSafetyFactor: Math.max(sampleProject.technical.inverterSafetyFactor, inputs.dcAcRatio),
      reserveMarginPercent: Math.round((inputs.dcAcRatio - 1) * 100)
    },
    financial: {
      ...sampleProject.financial,
      targetTariffPerKwh: inputs.gridTariffPerKwh,
      dieselPricePerLitre: inputs.dieselPricePerLitre,
      generatorFuelConsumptionLitrePerKwh: inputs.generatorEnabled ? inputs.fuelConsumption : 0,
      batteryReplacementYear: inputs.batteryReplacementYear,
      annualOmPercent: sampleProject.financial.annualOmPercent + inputs.generatorMaintenancePerKwh / 10000
    },
    microgrid: {
      ...sampleProject.microgrid!,
      gridMode: "interconnected",
      gridImportLimitKw: inputs.importLimitKw * Math.min(1, inputs.gridHoursPerDay / 24),
      gridExportLimitKw: activeExport ? Math.max(inputs.importLimitKw, inputs.peakLoadKw) : 0,
      exportAllowed: activeExport,
      anchorCustomerDemandKwhDay: 0,
      anchorCustomerTariffPerKwh: inputs.exportTariffPerKwh
    }
  };
}

export function buildHybridInputFromProject(project: ProjectModel): HybridInput {
  const dailyLoadKwh = project.loads.reduce((sum, load) => sum + load.quantity * load.powerKw * load.hoursPerDay, 0);
  const gridImportLimitKw = project.microgrid?.gridImportLimitKw ?? 0;
  return {
    dailyLoadKwh,
    peakLoadKw: project.loads.reduce((sum, load) => sum + load.quantity * load.powerKw, 0),
    gridHoursPerDay: gridImportLimitKw > 0 ? 24 : 0,
    gridTariffPerKwh: project.financial.targetTariffPerKwh,
    importLimitKw: gridImportLimitKw,
    exportAllowed: project.microgrid?.exportAllowed ?? false,
    exportTariffPerKwh: project.microgrid?.anchorCustomerTariffPerKwh ?? project.financial.targetTariffPerKwh,
    zeroExport: !(project.microgrid?.exportAllowed ?? false),
    backupHours: Math.max(project.technical.autonomyDays, 0.5) * 24,
    batteryChemistry: project.technical.batteryChemistry ?? "lfp",
    depthOfDischarge: project.technical.depthOfDischarge,
    batteryEfficiency: project.technical.batteryEfficiency ?? 0.92,
    reserveSoc: project.technical.reserveSoc ?? 0.15,
    batteryReplacementYear: project.financial.batteryReplacementYear,
    cRate: 0.5,
    generatorEnabled: project.financial.generatorFuelConsumptionLitrePerKwh > 0,
    generatorSizeKva: 0,
    fuelConsumption: project.financial.generatorFuelConsumptionLitrePerKwh,
    dieselPricePerLitre: project.financial.dieselPricePerLitre,
    generatorMaintenancePerKwh: 45,
    generatorMinLoading: project.technical.generatorMinLoading ?? 0.3,
    performanceRatio: project.technical.performanceRatio,
    degradationPercent: 0,
    dcAcRatio: project.technical.inverterSafetyFactor,
    targetReliability: project.setup.targetReliability,
    dispatchStrategy: "pv-first"
  };
}
