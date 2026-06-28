import type { DispatchResult, LoadSummary } from "@/lib/types";

export function offGridChartPayload(load: LoadSummary, dispatch: DispatchResult) {
  return {
    loadProfile: load.profile24h,
    dispatch: dispatch.hourly,
    batterySoc: dispatch.hourly.map((point) => ({ hour: point.label, soc: point.batterySocKwh ?? 0 })),
    generatorRuntime: dispatch.hourly.map((point) => ({ hour: point.label, generator: point.generatorKw ?? 0, unmet: point.unmetKw ?? 0 }))
  };
}
