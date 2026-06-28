import type { FinancialResult, ProjectModel, SizingResult } from "@/lib/types";
import type { ScenarioReportPayload } from "../types";
import type { GridTieDispatch } from "./dispatch";
import type { GridTieFinancials } from "./financial";

const formatNumber = (value: number) => Math.round(value).toLocaleString("en-NG");
const money = (value: number) => `NGN ${formatNumber(value)}`;

export function gridTieReport(project: ProjectModel, sizing: SizingResult, dispatch: GridTieDispatch, financial: FinancialResult, finance: GridTieFinancials): ScenarioReportPayload {
  return {
    title: "Grid-tie PV recommendation",
    summary: `Recommended grid-tie system for ${project.setup.community}: ${sizing.pvKwp} kWp PV with ${sizing.inverterKw} kWac inverter capacity.`,
    sections: [
      { title: "System", rows: [{ label: "PV size", value: `${sizing.pvKwp} kWp` }, { label: "Inverter", value: `${sizing.inverterKw} kWac` }] },
      { title: "Energy", rows: [{ label: "Annual generation", value: `${formatNumber(sizing.pvAnnualGenerationKwh)} kWh` }, { label: "Self-consumption", value: `${dispatch.selfConsumption}%` }] },
      { title: "Finance", rows: [{ label: "Annual savings", value: money(finance.annualSavings) }, { label: "Payback", value: `${financial.paybackYears} years` }] }
    ]
  };
}
