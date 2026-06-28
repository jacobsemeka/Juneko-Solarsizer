import type { DispatchResult, LoadSummary, MicrogridGrowthPoint, MicrogridNetworkResult } from "@/lib/types";

export function microgridChartPayload(load: LoadSummary, dispatch: DispatchResult, network: MicrogridNetworkResult, growth: MicrogridGrowthPoint[]) {
  return {
    loadProfile: load.profile24h,
    dispatch: dispatch.hourly,
    network,
    growth
  };
}
