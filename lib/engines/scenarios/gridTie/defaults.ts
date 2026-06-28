import { sampleProject } from "@/lib/sampleProject";
import type { GridTieInput } from "./types";

export const defaultGridTieInput: GridTieInput = {
  annualConsumptionKwh: 240000,
  monthlyBill: 7800000,
  tariffPerKwh: 390,
  demandChargePerKw: 2500,
  exportTariffPerKwh: 120,
  zeroExport: true,
  roofAreaM2: 1800,
  roofTiltDeg: 10,
  roofOrientation: "south",
  moduleType: "topcon",
  moduleEfficiency: 0.215,
  dcAcRatio: 1.25,
  inverterEfficiency: 0.975,
  connectionLimitKw: 180,
  sizingMode: "recommended"
};

export function defaultGridTieProject() {
  return { ...sampleProject, setup: { ...sampleProject.setup, gridAvailability: "grid-connected" as const } };
}
