import { annualPvGeneration } from "@/lib/engines/pvEngine";
import type { DispatchResult, HourlyPoint, LoadSummary, ProjectModel, SizingResult } from "@/lib/types";
import type { HybridDispatchStrategy, HybridInput } from "./types";

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

type DispatchPolicy = {
  reserveSoc: number;
  order: Array<"battery" | "grid" | "generator" | "peak-shave">;
  chargeFromPvFirst: boolean;
};

const dispatchPolicies: Record<HybridDispatchStrategy, DispatchPolicy> = {
  "pv-first": {
    reserveSoc: 0.18,
    order: ["battery", "grid", "generator"],
    chargeFromPvFirst: true
  },
  "battery-first": {
    reserveSoc: 0.1,
    order: ["battery", "grid", "generator"],
    chargeFromPvFirst: true
  },
  "peak-shaving": {
    reserveSoc: 0.2,
    order: ["peak-shave", "grid", "battery", "generator"],
    chargeFromPvFirst: true
  },
  "backup-priority": {
    reserveSoc: 0.42,
    order: ["grid", "generator", "battery"],
    chargeFromPvFirst: true
  },
  "diesel-reduction": {
    reserveSoc: 0.14,
    order: ["battery", "grid", "generator"],
    chargeFromPvFirst: true
  }
};

export function dispatchHybridSystem(project: ProjectModel, inputs: HybridInput, load: LoadSummary, sizing: SizingResult): DispatchResult {
  const policy = dispatchPolicies[inputs.dispatchStrategy];
  const batteryCapacity = sizing.batteryUsableKwh;
  const batteryEfficiency = project.technical.batteryEfficiency ?? 0.92;
  const generatorKwLimit = inputs.generatorEnabled ? sizing.generatorKva * project.technical.powerFactor : 0;
  const gridLimitKw = Math.max(0, inputs.importLimitKw);
  const gridHours = Math.max(0, Math.min(24, inputs.gridHoursPerDay));
  const effectiveReserveSoc = Math.max(inputs.reserveSoc, policy.reserveSoc);
  let soc = batteryCapacity * Math.min(0.85, Math.max(0.55, effectiveReserveSoc + 0.35));
  let pvServedKwh = 0;
  let batteryServedKwh = 0;
  let gridImportKwh = 0;
  let gridExportKwh = 0;
  let generatorKwh = 0;
  let curtailedKwh = 0;
  let unmetLoadKwh = 0;

  const hourly = load.hourlyProfile.map((point) => {
    const pvKw = pvShape(point.hour) * sizing.pvKwp;
    let remainingLoad = point.loadKw;
    let gridImportKw = 0;
    let generatorKw = 0;
    let batteryChargeKw = 0;
    let batteryDischargeKw = 0;
    let gridExportKw = 0;

    const pvToLoad = Math.min(pvKw, remainingLoad);
    remainingLoad -= pvToLoad;
    pvServedKwh += pvToLoad;

    let excessPv = Math.max(0, pvKw - pvToLoad);
    if (policy.chargeFromPvFirst) {
      const charged = chargeBattery(excessPv);
      batteryChargeKw += charged;
      excessPv -= charged;
    }

    for (const step of policy.order) {
      if (remainingLoad <= 0) break;
      if (step === "peak-shave") {
        const gridTarget = isGridAvailable(point.hour, gridHours) ? Math.min(remainingLoad, gridLimitKw) : 0;
        const peakPortion = Math.max(0, remainingLoad - gridTarget);
        const discharged = dischargeBattery(peakPortion);
        batteryDischargeKw += discharged;
        remainingLoad -= discharged;
        batteryServedKwh += discharged;
      }
      if (step === "battery") {
        const discharged = dischargeBattery(remainingLoad);
        batteryDischargeKw += discharged;
        remainingLoad -= discharged;
        batteryServedKwh += discharged;
      }
      if (step === "grid") {
        const imported = importGrid(remainingLoad, point.hour);
        gridImportKw += imported;
        remainingLoad -= imported;
        gridImportKwh += imported;
      }
      if (step === "generator") {
        const generated = Math.min(remainingLoad, generatorKwLimit);
        generatorKw += generated;
        remainingLoad -= generated;
        generatorKwh += generated;
      }
    }

    if (excessPv > 0 && project.microgrid?.exportAllowed) {
      gridExportKw = Math.min(excessPv, project.microgrid.gridExportLimitKw);
      gridExportKwh += gridExportKw;
      excessPv -= gridExportKw;
    }

    curtailedKwh += Math.max(0, excessPv);
    unmetLoadKwh += Math.max(0, remainingLoad);

    return {
      ...point,
      pvKw: round(pvKw),
      batterySocKwh: round(soc),
      batteryChargeKw: round(batteryChargeKw),
      batteryDischargeKw: round(batteryDischargeKw),
      gridImportKw: round(gridImportKw),
      gridExportKw: round(gridExportKw),
      generatorKw: round(generatorKw),
      curtailedKw: round(Math.max(0, excessPv)),
      unmetKw: round(Math.max(0, remainingLoad))
    };
  });

  const totalLoad = load.hourlyProfile.reduce((sum, point) => sum + point.loadKw, 0);
  const renewableFraction = ((pvServedKwh + batteryServedKwh) / Math.max(totalLoad, 1)) * 100;
  const annualGeneratorKwh = generatorKwh * 365;
  const dispatch = {
    hourly,
    pvServedKwh: round(Math.min(pvServedKwh * 365, annualPvGeneration(project, sizing.pvKwp))),
    batteryServedKwh: round(batteryServedKwh * 365),
    gridImportKwh: round(gridImportKwh * 365),
    gridExportKwh: round(gridExportKwh * 365),
    generatorKwh: round(annualGeneratorKwh),
    curtailedKwh: round(curtailedKwh * 365),
    unmetLoadKwh: round(unmetLoadKwh * 365),
    dieselLitres: round(annualGeneratorKwh * project.financial.generatorFuelConsumptionLitrePerKwh),
    renewableFraction: round(renewableFraction),
    reliability: round(100 - (unmetLoadKwh / Math.max(totalLoad, 1)) * 100)
  };

  return dispatch;

  function chargeBattery(availableKw: number) {
    const chargeRoom = Math.max(0, batteryCapacity - soc);
    const chargeKw = Math.min(availableKw, chargeRoom / Math.max(batteryEfficiency, 0.01));
    soc += chargeKw * batteryEfficiency;
    return chargeKw;
  }

  function dischargeBattery(requiredKw: number) {
    const reserve = batteryCapacity * effectiveReserveSoc;
    const availableKwh = Math.max(0, soc - reserve);
    const dischargeLimitKw = Math.max(0, batteryCapacity * inputs.cRate);
    const dischargeKw = Math.min(requiredKw, availableKwh, dischargeLimitKw || requiredKw);
    soc -= dischargeKw;
    return dischargeKw;
  }

  function importGrid(requiredKw: number, hour: number) {
    if (!isGridAvailable(hour, gridHours)) return 0;
    return Math.min(requiredKw, gridLimitKw);
  }
}

function isGridAvailable(hour: number, gridHours: number) {
  if (gridHours >= 24) return true;
  if (gridHours <= 0) return false;
  const startHour = 8;
  const endHour = startHour + gridHours;
  return hour >= startHour && hour < endHour;
}

function pvShape(hour: number) {
  if (hour < 6 || hour > 18) return 0;
  const x = (hour - 6) / 12;
  return Math.sin(Math.PI * x);
}
