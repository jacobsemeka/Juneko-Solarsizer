export type GridTieSizingMode = "conservative" | "recommended" | "maximum";

export type GridTieInput = {
  annualConsumptionKwh: number;
  monthlyBill: number;
  tariffPerKwh: number;
  demandChargePerKw: number;
  exportTariffPerKwh: number;
  zeroExport: boolean;
  roofAreaM2: number;
  roofTiltDeg: number;
  roofOrientation: "south" | "east-west" | "flat" | "north";
  moduleType: "mono-perc" | "topcon" | "hjt";
  moduleEfficiency: number;
  dcAcRatio: number;
  inverterEfficiency: number;
  connectionLimitKw: number;
  sizingMode: GridTieSizingMode;
};

export type GridTieSizingOptionSet = {
  conservative: number;
  recommended: number;
  maximum: number;
};
