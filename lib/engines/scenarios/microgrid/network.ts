import type { LoadSummary, MicrogridGrowthPoint, MicrogridNetworkResult, ProjectModel } from "@/lib/types";
import { round } from "../types";

export function calculateMicrogridNetwork(project: ProjectModel, load: LoadSummary): MicrogridNetworkResult {
  const mg = project.microgrid;
  const diversityFactor = mg?.diversityFactor ?? 0.75;
  const diversifiedPeakKw = load.peakDemandKw * diversityFactor;
  const transformerCount = mg?.transformerCount ?? Math.max(1, Math.ceil(diversifiedPeakKw / 200));
  const transformerSizeKva = mg?.transformerSizeKva ?? 200;
  const totalTransformerCapacityKva = transformerCount * transformerSizeKva;
  const poleSpacingM = mg?.poleSpacingM ?? 45;
  const lvNetworkLengthKm = mg?.lvNetworkLengthKm ?? 0;
  const estimatedPoleCount = Math.ceil((lvNetworkLengthKm * 1000) / Math.max(poleSpacingM, 1));
  return {
    diversityFactor,
    diversifiedPeakKw: round(diversifiedPeakKw),
    transformerCount,
    transformerSizeKva,
    totalTransformerCapacityKva,
    transformerLoadingPercent: round((diversifiedPeakKw / Math.max(totalTransformerCapacityKva * project.technical.powerFactor, 1)) * 100),
    lvNetworkLengthKm,
    poleCount: mg?.poleCount && mg.poleCount > 0 ? mg.poleCount : estimatedPoleCount,
    conductorType: mg?.conductorType ?? "LV conductor to be confirmed",
    distributionLossKwhYear: round(load.annualEnergyDemandKwh * (mg?.lineLossPercent ?? project.technical.distributionLosses)),
    networkLossPercent: mg?.lineLossPercent ?? project.technical.distributionLosses,
    gridMode: mg?.gridMode ?? (project.setup.gridAvailability === "off-grid" || project.setup.gridAvailability === "future-grid-arrival" ? "isolated" : "interconnected"),
    gridImportLimitKw: mg?.gridImportLimitKw ?? 0,
    gridExportLimitKw: mg?.gridExportLimitKw ?? 0
  };
}

export function applyMicrogridLosses(load: LoadSummary, lossPercent: number): LoadSummary {
  const factor = 1 + lossPercent;
  return {
    ...load,
    dailyEnergyKwh: round(load.dailyEnergyKwh * factor),
    peakDemandKw: round(load.peakDemandKw * factor),
    surgeDemandKw: round(load.surgeDemandKw * factor),
    daytimeLoadKwh: round(load.daytimeLoadKwh * factor),
    nighttimeLoadKwh: round(load.nighttimeLoadKwh * factor),
    criticalLoadKwh: round(load.criticalLoadKwh * factor),
    annualEnergyDemandKwh: round(load.annualEnergyDemandKwh * factor),
    averageHourlyLoadKw: round(load.averageHourlyLoadKw * factor),
    profile24h: load.profile24h.map((point) => ({ ...point, loadKw: round(point.loadKw * factor) })),
    hourlyProfile: load.hourlyProfile.map((point) => ({ ...point, loadKw: round(point.loadKw * factor) }))
  };
}

export function buildMicrogridGrowthForecast(project: ProjectModel, load: LoadSummary, annualRevenue: number): MicrogridGrowthPoint[] {
  const customerBase = project.loads.find((item) => item.id === "households")?.quantity ?? 0;
  const demandGrowth = project.financial.demandGrowthPercent + (project.microgrid?.productiveLoadGrowthPercent ?? 0) * 0.35;
  const customerGrowth = project.microgrid?.customerGrowthPercent ?? project.financial.customerGrowthPercent ?? 0.03;
  return Array.from({ length: 10 }, (_, index) => {
    const year = index + 1;
    return {
      year,
      communityDemandKwh: round(load.annualEnergyDemandKwh * (1 + demandGrowth) ** index),
      customers: Math.round(customerBase * (1 + customerGrowth) ** index),
      revenue: round(annualRevenue * (1 + demandGrowth) ** index)
    };
  });
}
