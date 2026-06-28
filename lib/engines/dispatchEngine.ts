import { annualPvGeneration } from "./pvEngine";
import type { DispatchResult, HourlyPoint, ProjectModel, SizingResult } from "../types/projectTypes";

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

export function simulateRepresentativeDay(project: ProjectModel, sizing: SizingResult, hourlyLoad: HourlyPoint[]): DispatchResult {
  const batteryCapacity = sizing.batteryUsableKwh;
  let soc = batteryCapacity * 0.55;
  let pvServedKwh = 0;
  let batteryServedKwh = 0;
  let gridImportKwh = 0;
  let gridExportKwh = 0;
  let generatorKwh = 0;
  let curtailedKwh = 0;
  let unmetLoadKwh = 0;

  const hourly = hourlyLoad.map((point) => {
    const pvKw = pvShape(point.hour) * sizing.pvKwp;
    let remainingLoad = point.loadKw;
    const pvToLoad = Math.min(pvKw, remainingLoad);
    remainingLoad -= pvToLoad;
    pvServedKwh += pvToLoad;

    const excessPv = Math.max(0, pvKw - pvToLoad);
    const chargeRoom = Math.max(0, batteryCapacity - soc);
    const batteryChargeKw = Math.min(excessPv, chargeRoom);
    soc += batteryChargeKw * (project.technical.batteryEfficiency ?? 0.92);
    curtailedKwh += Math.max(0, excessPv - batteryChargeKw);

    const reserve = batteryCapacity * (project.technical.reserveSoc ?? 0.15);
    const batteryDischargeKw = Math.min(remainingLoad, Math.max(0, soc - reserve));
    soc -= batteryDischargeKw;
    remainingLoad -= batteryDischargeKw;
    batteryServedKwh += batteryDischargeKw;

    let gridImportKw = 0;
    let generatorKw = 0;
    if (remainingLoad > 0) {
      generatorKw = Math.min(remainingLoad, sizing.generatorKva * project.technical.powerFactor);
      generatorKwh += generatorKw;
      remainingLoad -= generatorKw;
    }
    if (remainingLoad > 0 && project.microgrid?.gridMode === "interconnected") {
      gridImportKw = Math.min(remainingLoad, project.microgrid.gridImportLimitKw);
      gridImportKwh += gridImportKw;
      remainingLoad -= gridImportKw;
    }
    const gridExportKw = project.microgrid?.exportAllowed ? Math.min(Math.max(0, excessPv - batteryChargeKw), project.microgrid.gridExportLimitKw) : 0;
    gridExportKwh += gridExportKw;
    curtailedKwh -= gridExportKw;
    unmetLoadKwh += remainingLoad;

    return {
      ...point,
      pvKw: round(pvKw),
      batterySocKwh: round(soc),
      batteryChargeKw: round(batteryChargeKw),
      batteryDischargeKw: round(batteryDischargeKw),
      gridImportKw: round(gridImportKw),
      gridExportKw: round(gridExportKw),
      generatorKw: round(generatorKw),
      curtailedKw: round(Math.max(0, excessPv - batteryChargeKw)),
      unmetKw: round(remainingLoad)
    };
  });

  const totalLoad = hourlyLoad.reduce((sum, point) => sum + point.loadKw, 0);
  const renewableFraction = ((pvServedKwh + batteryServedKwh) / Math.max(totalLoad, 1)) * 100;
  const annualDieselKwh = generatorKwh * 365;

  return {
    hourly,
    pvServedKwh: round(pvServedKwh * 365),
    batteryServedKwh: round(batteryServedKwh * 365),
    gridImportKwh: round(gridImportKwh * 365),
    gridExportKwh: round(gridExportKwh * 365),
    generatorKwh: round(annualDieselKwh),
    curtailedKwh: round(curtailedKwh * 365),
    unmetLoadKwh: round(unmetLoadKwh * 365),
    dieselLitres: round(annualDieselKwh * project.financial.generatorFuelConsumptionLitrePerKwh),
    renewableFraction: round(renewableFraction),
    reliability: round(100 - (unmetLoadKwh / Math.max(totalLoad, 1)) * 100)
  };
}

export function estimateAnnualDispatch(project: ProjectModel, sizing: SizingResult, hourlyLoad: HourlyPoint[]) {
  const dispatch = simulateRepresentativeDay(project, sizing, hourlyLoad);
  const pvAnnual = annualPvGeneration(project, sizing.pvKwp);
  return { ...dispatch, pvServedKwh: Math.min(dispatch.pvServedKwh, pvAnnual) };
}

function pvShape(hour: number) {
  if (hour < 6 || hour > 18) return 0;
  const x = (hour - 6) / 12;
  return Math.sin(Math.PI * x);
}
