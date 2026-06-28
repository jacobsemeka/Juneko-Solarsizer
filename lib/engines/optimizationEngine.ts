import { sizeBattery } from "./batteryEngine";
import { estimateAnnualDispatch } from "./dispatchEngine";
import { calculateFinancials } from "./financialEngine";
import { sizeGenerator } from "./generatorEngine";
import { sizeInverter } from "./inverterEngine";
import { calculateLoadSummary } from "./loadEngine";
import { annualPvGeneration, getPeakSunHours, sizePvArray } from "./pvEngine";
import type { ProjectModel, SizingResult } from "../types/projectTypes";

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

export type OptimizationCandidate = {
  rank?: number;
  pvMultiplier: number;
  batteryMultiplier: number;
  generatorMultiplier: number;
  sizing: SizingResult;
  capex: number;
  lcoe: number;
  npv: number;
  irr: number;
  paybackYears: number;
  renewableFraction: number;
  dieselLitres: number;
  reliability: number;
  score: number;
  constraintViolations: string[];
};

export function optimizeSystem(project: ProjectModel): OptimizationCandidate[] {
  const load = calculateLoadSummary(project.loads);
  const candidates: OptimizationCandidate[] = [];
  for (const pvMultiplier of [0.9, 1, 1.15, 1.3]) {
    for (const batteryMultiplier of [0.8, 1, 1.25, 1.5]) {
      for (const generatorMultiplier of [0.8, 1, 1.2]) {
        const pvKwp = sizePvArray(project, load, pvMultiplier);
        const battery = sizeBattery(project, load);
        const inverterKw = sizeInverter(project, load);
        const generatorKva = sizeGenerator(project, load) * generatorMultiplier;
        const pvAnnualGenerationKwh = annualPvGeneration(project, pvKwp);
        const renewableFraction = Math.min(98, (pvAnnualGenerationKwh / Math.max(load.annualEnergyDemandKwh, 1)) * 100);
        const sizing: SizingResult = {
          peakSunHours: getPeakSunHours(project),
          pvKwp,
          batteryUsableKwh: round(battery.usableKwh * batteryMultiplier),
          batteryNominalKwh: round(battery.nominalKwh * batteryMultiplier),
          inverterKw,
          generatorKva: round(generatorKva),
          pvAnnualGenerationKwh,
          batteryCyclesPerYear: 300,
          dieselRuntimeHoursPerYear: round((100 - renewableFraction) * 36.5),
          renewableFraction: round(renewableFraction),
          excessEnergyKwh: Math.max(0, pvAnnualGenerationKwh - load.annualEnergyDemandKwh),
          systemLossesKwh: round(pvAnnualGenerationKwh * project.technical.distributionLosses),
          reliabilityEstimate: Math.min(project.setup.targetReliability, 92 + renewableFraction * 0.07 + project.technical.autonomyDays)
        };
        const dispatch = estimateAnnualDispatch(project, sizing, load.hourlyProfile);
        const financial = calculateFinancials(project, load, sizing);
        const constraintViolations = [
          ...(dispatch.reliability < project.setup.targetReliability ? [`Reliability below ${project.setup.targetReliability}% target`] : []),
          ...(sizing.renewableFraction < 50 ? ["Renewable fraction below 50%"] : []),
          ...(financial.npv < 0 ? ["Negative NPV"] : [])
        ];
        const score = scoreCandidate(financial.lcoe, dispatch.reliability, sizing.renewableFraction, dispatch.dieselLitres, constraintViolations.length);
        candidates.push({
          pvMultiplier,
          batteryMultiplier,
          generatorMultiplier,
          sizing,
          capex: financial.capex.total,
          lcoe: financial.lcoe,
          npv: financial.npv,
          irr: financial.irr,
          paybackYears: financial.paybackYears,
          renewableFraction: sizing.renewableFraction,
          dieselLitres: dispatch.dieselLitres,
          reliability: dispatch.reliability,
          score,
          constraintViolations
        });
      }
    }
  }
  return candidates.sort((a, b) => b.score - a.score).map((candidate, index) => ({ ...candidate, rank: index + 1 }));
}

function scoreCandidate(lcoe: number, reliability: number, renewableFraction: number, dieselLitres: number, violations: number) {
  const lcoeScore = Math.max(0, 100 - lcoe / 8);
  const dieselScore = Math.max(0, 100 - dieselLitres / 5000);
  return round(lcoeScore * 0.35 + reliability * 0.25 + renewableFraction * 0.25 + dieselScore * 0.15 - violations * 18);
}
