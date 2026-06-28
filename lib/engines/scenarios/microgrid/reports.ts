import type { DispatchResult, FinancialResult, MicrogridNetworkResult, ProjectModel, SizingResult } from "@/lib/types";
import type { ScenarioReportPayload } from "../types";

export function microgridReport(project: ProjectModel, sizing: SizingResult, dispatch: DispatchResult, financial: FinancialResult, network: MicrogridNetworkResult): ScenarioReportPayload {
  return {
    title: "Microgrid Engineering and Investment Report",
    summary: `${project.setup.community}: ${sizing.pvKwp} kWp PV, ${sizing.batteryNominalKwh} kWh battery, ${sizing.generatorKva} kVA diesel backup and ${network.transformerCount} transformer(s).`,
    sections: [
      {
        title: "Engineering",
        rows: [
          { label: "Renewable fraction", value: `${sizing.renewableFraction}%` },
          { label: "Reliability", value: `${dispatch.reliability}%` },
          { label: "Transformer loading", value: `${network.transformerLoadingPercent}%` }
        ]
      },
      {
        title: "Investment",
        rows: [
          { label: "CAPEX", value: `NGN ${financial.capex.total.toLocaleString("en-NG")}` },
          { label: "NPV", value: `NGN ${financial.npv.toLocaleString("en-NG")}` },
          { label: "Payback", value: `${financial.paybackYears} years` }
        ]
      }
    ]
  };
}
