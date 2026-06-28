import type { HourlyPoint, LoadInput, LoadSummary } from "../types/projectTypes";

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

export function buildHourlyLoadProfile(loads: LoadInput[]): HourlyPoint[] {
  return Array.from({ length: 24 }, (_, hour) => {
    const isDay = hour >= 7 && hour <= 18;
    const loadKw = loads.reduce((sum, load) => {
      const split = isDay ? load.daytimePercent / 100 : load.nighttimePercent / 100;
      const windowHours = 12;
      return sum + (load.quantity * load.powerKw * load.hoursPerDay * split) / windowHours;
    }, 0);
    const eveningPeak = hour >= 19 && hour <= 22 ? 1.22 : 1;
    const productivePeak = hour >= 9 && hour <= 16 ? 1.12 : 1;
    return { hour, label: `${String(hour).padStart(2, "0")}:00`, loadKw: round(loadKw * eveningPeak * productivePeak) };
  });
}

export function calculateLoadSummary(loads: LoadInput[]): LoadSummary {
  const dailyEnergyKwh = loads.reduce((sum, load) => sum + load.quantity * load.powerKw * load.hoursPerDay, 0);
  const peakDemandKw = loads.reduce((sum, load) => sum + load.quantity * load.powerKw * coincidenceFactor(load), 0);
  const surgeDemandKw = loads.reduce((sum, load) => sum + load.quantity * load.powerKw * (load.startupSurgeMultiplier ?? 1), 0);
  const daytimeLoadKwh = loads.reduce((sum, load) => sum + load.quantity * load.powerKw * load.hoursPerDay * (load.daytimePercent / 100), 0);
  const nighttimeLoadKwh = loads.reduce((sum, load) => sum + load.quantity * load.powerKw * load.hoursPerDay * (load.nighttimePercent / 100), 0);
  const criticalLoadKwh = loads.filter((load) => load.critical).reduce((sum, load) => sum + load.quantity * load.powerKw * load.hoursPerDay, 0);
  const hourlyProfile = buildHourlyLoadProfile(loads);

  return {
    dailyEnergyKwh: round(dailyEnergyKwh),
    peakDemandKw: round(peakDemandKw),
    surgeDemandKw: round(surgeDemandKw),
    daytimeLoadKwh: round(daytimeLoadKwh),
    nighttimeLoadKwh: round(nighttimeLoadKwh),
    criticalLoadKwh: round(criticalLoadKwh || dailyEnergyKwh * 0.72),
    annualEnergyDemandKwh: round(dailyEnergyKwh * 365),
    averageHourlyLoadKw: round(dailyEnergyKwh / 24),
    profile24h: hourlyProfile.map((point) => ({ hour: point.label, loadKw: point.loadKw })),
    hourlyProfile
  };
}

function coincidenceFactor(load: LoadInput) {
  if (load.id.includes("household") || load.id.includes("res-tier")) return 0.42;
  if (load.id.includes("street")) return 0.95;
  if (load.powerKw >= 5) return 0.62;
  return 0.55;
}
