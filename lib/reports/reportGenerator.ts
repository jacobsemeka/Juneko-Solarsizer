import type { FinancialResult, LoadSummary, ProjectModel, SizingResult, Warning } from "../types/projectTypes";

export function generateReportSummary(project: ProjectModel, load: LoadSummary, sizing: SizingResult, financial: FinancialResult, warnings: Warning[]) {
  return {
    title: project.setup.name,
    location: `${project.setup.community}, ${project.setup.state}, ${project.setup.country ?? "Nigeria"}`,
    technical: {
      dailyDemandKwh: load.dailyEnergyKwh,
      peakDemandKw: load.peakDemandKw,
      pvKwp: sizing.pvKwp,
      batteryKwh: sizing.batteryNominalKwh,
      inverterKw: sizing.inverterKw,
      generatorKva: sizing.generatorKva,
      renewableFraction: sizing.renewableFraction
    },
    financial: {
      capex: financial.capex.total,
      annualOpex: financial.annualOpex,
      lcoe: financial.lcoe,
      requiredTariff: financial.requiredTariff,
      npv: financial.npv,
      irr: financial.irr,
      paybackYears: financial.paybackYears
    },
    warnings: warnings.map((warning) => warning.message)
  };
}
