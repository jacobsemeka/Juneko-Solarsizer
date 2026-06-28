import type { DispatchResult, ProjectModel, SizingResult } from "@/lib/types";
import type { ScenarioReportPayload } from "../types";
import { round } from "../types";
import type { HybridFinancialResult } from "./financial";

export function hybridReport(project: ProjectModel, sizing: SizingResult, dispatch: DispatchResult, financial: HybridFinancialResult): ScenarioReportPayload {
  return {
    title: "Hybrid PV + Battery Recommendation",
    summary: `${project.setup.community}: ${sizing.pvKwp} kWp PV, ${sizing.batteryNominalKwh} kWh battery, ${sizing.inverterKw} kW inverter and ${sizing.generatorKva} kVA backup.`,
    sections: [
      {
        title: "System",
        rows: [
          { label: "PV array", value: `${sizing.pvKwp} kWp` },
          { label: "Battery", value: `${sizing.batteryNominalKwh} kWh` },
          { label: "Reliability", value: `${dispatch.reliability}%` }
        ]
      },
      {
        title: "Commercial",
        rows: [
          { label: "Annual savings", value: `NGN ${round(financial.annualSavings).toLocaleString("en-NG")}` },
          { label: "Payback", value: `${financial.paybackYears} years` },
          { label: "LCOE", value: `NGN ${financial.lcoe}/kWh` }
        ]
      }
    ]
  };
}
