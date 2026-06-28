import type { GridAvailability } from "../types/projectTypes";

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

export function gridAvailabilityHours(mode: GridAvailability) {
  if (mode === "grid-connected") return 22;
  if (mode === "weak-grid") return 10;
  if (mode === "future-grid-arrival") return 0;
  return 0;
}

export function gridReliabilityFactor(mode: GridAvailability) {
  if (mode === "grid-connected") return 0.9;
  if (mode === "weak-grid") return 0.45;
  if (mode === "future-grid-arrival") return 0;
  return 0;
}

export function gridConnectionLimitedPvCapacity(connectionLimitKw: number, dcAcRatio: number) {
  return round(Math.max(0, connectionLimitKw) * Math.max(dcAcRatio, 0));
}

export function gridTieInverterCapacity(pvKwp: number, dcAcRatio: number, connectionLimitKw: number) {
  return round(Math.min(pvKwp / Math.max(dcAcRatio, 0.1), Math.max(connectionLimitKw, 0)));
}

export function dispatchGridTieSurplus({
  annualPvGenerationKwh,
  annualLoadKwh,
  daytimeLoadKwh,
  zeroExport,
  maxExportPowerKw
}: {
  annualPvGenerationKwh: number;
  annualLoadKwh: number;
  daytimeLoadKwh?: number;
  zeroExport: boolean;
  maxExportPowerKw?: number;
}) {
  const annualSelfConsumptionLimit = Math.max(0, daytimeLoadKwh ?? annualLoadKwh * 0.58);
  const selfConsumedKwh = Math.min(annualPvGenerationKwh, annualSelfConsumptionLimit);
  const surplusKwh = Math.max(0, annualPvGenerationKwh - selfConsumedKwh);
  const annualExportCap = typeof maxExportPowerKw === "number" && maxExportPowerKw > 0 ? maxExportPowerKw * 365 * 5 : Number.POSITIVE_INFINITY;
  const exportEnergyKwh = zeroExport ? 0 : Math.min(surplusKwh, annualExportCap);
  const curtailedKwh = Math.max(0, surplusKwh - exportEnergyKwh);

  return {
    selfConsumedKwh: round(selfConsumedKwh),
    exportEnergyKwh: round(exportEnergyKwh),
    curtailedKwh: round(curtailedKwh),
    selfConsumption: round((selfConsumedKwh / Math.max(annualPvGenerationKwh, 1)) * 100),
    selfSufficiency: round((selfConsumedKwh / Math.max(annualLoadKwh, 1)) * 100)
  };
}
