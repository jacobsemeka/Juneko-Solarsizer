import { dispatchGridTieSurplus } from "@/lib/engines/gridEngine";
import type { LoadSummary, SizingResult } from "@/lib/types";
import type { GridTieInput } from "./types";

export type GridTieDispatch = {
  selfConsumedKwh: number;
  exportEnergyKwh: number;
  curtailedKwh: number;
  selfConsumption: number;
  selfSufficiency: number;
};

export function dispatchGridTieEnergy(inputs: GridTieInput, load: LoadSummary, sizing: SizingResult): GridTieDispatch {
  return dispatchGridTieSurplus({
    annualPvGenerationKwh: sizing.pvAnnualGenerationKwh,
    annualLoadKwh: load.annualEnergyDemandKwh,
    daytimeLoadKwh: load.daytimeLoadKwh * 365,
    zeroExport: inputs.zeroExport
  });
}
