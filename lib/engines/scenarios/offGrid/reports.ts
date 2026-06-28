import type { DispatchResult, FinancialResult, ProjectModel, SizingResult } from "@/lib/types";
import type { ScenarioReportPayload } from "../types";

const formatNumber = (value: number) => Math.round(value).toLocaleString("en-NG");
const money = (value: number) => `NGN ${formatNumber(value)}`;

export function offGridReport(project: ProjectModel, sizing: SizingResult, dispatch: DispatchResult, financial: FinancialResult, autonomyHours: number): ScenarioReportPayload {
  return {
    title: "Off-grid system recommendation",
    summary: `Recommended standalone system for ${project.setup.community}: ${sizing.pvKwp} kWp PV, ${sizing.batteryNominalKwh} kWh battery and ${sizing.generatorKva} kVA optional generator.`,
    sections: [
      { title: "Outputs", rows: [{ label: "PV", value: `${sizing.pvKwp} kWp` }, { label: "Battery", value: `${sizing.batteryNominalKwh} kWh` }, { label: "Generator", value: `${sizing.generatorKva} kVA` }] },
      { title: "Performance", rows: [{ label: "Autonomy", value: `${autonomyHours} hours` }, { label: "Reliability", value: `${dispatch.reliability}%` }, { label: "Diesel", value: `${formatNumber(dispatch.dieselLitres)} L/year` }] },
      { title: "Economics", rows: [{ label: "LCOE", value: `${money(financial.lcoe)}/kWh` }, { label: "Payback", value: `${financial.paybackYears} years` }] }
    ]
  };
}
