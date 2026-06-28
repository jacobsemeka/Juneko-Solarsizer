import type { DispatchResult, LoadSummary } from "@/lib/types";

export function hybridChartPayload(load: LoadSummary, dispatch: DispatchResult) {
  return {
    loadProfile: load.profile24h,
    dispatch: dispatch.hourly,
    energyMix: {
      renewableFraction: dispatch.renewableFraction,
      gridImportKwh: dispatch.gridImportKwh,
      generatorKwh: dispatch.generatorKwh
    }
  };
}
