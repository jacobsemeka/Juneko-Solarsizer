export type ScenarioKind = "grid-tie" | "hybrid" | "off-grid" | "microgrid" | "water-pumping" | "streetlighting";

export type CustomerType =
  | "residential"
  | "estate"
  | "factory"
  | "hospital"
  | "hotel"
  | "school"
  | "supermarket"
  | "cold-room"
  | "telecom"
  | "water-pumping"
  | "farm"
  | "industrial-park"
  | "rural-village"
  | "agricultural-community"
  | "mini-industrial-park";

export type ProjectType =
  | "isolated-mini-grid"
  | "interconnected-mini-grid"
  | "ci-microgrid"
  | "telecom-site"
  | "rural-community";

export type GridAvailability = "off-grid" | "weak-grid" | "grid-connected" | "future-grid-arrival";
export type Currency = "NGN" | "USD";
export type BatteryChemistry = "lfp" | "nmc" | "lead-acid";
export type WarningSeverity = "info" | "warning" | "critical";

export type MicrogridGridMode = "isolated" | "interconnected";

export type ProjectSetup = {
  name: string;
  country?: string;
  state: string;
  community: string;
  latitude: number;
  longitude: number;
  projectType: ProjectType;
  gridAvailability: GridAvailability;
  customerType?: CustomerType;
  targetReliability: 95 | 97 | 98 | 99 | 99.5;
  currency: Currency;
  exchangeRate: number;
  projectLifetimeYears?: number;
  inflationRate?: number;
  discountRate?: number;
  peakSunHoursOverride?: number;
};

export type LoadInput = {
  id: string;
  label: string;
  category?: string;
  quantity: number;
  powerKw: number;
  startupSurgeMultiplier?: number;
  hoursPerDay: number;
  daytimePercent: number;
  nighttimePercent: number;
  priority?: 1 | 2 | 3;
  critical?: boolean;
  seasonalFactor?: number;
};

export type TechnicalAssumptions = {
  performanceRatio: number;
  depthOfDischarge: number;
  inverterSafetyFactor: number;
  powerFactor: number;
  distributionLosses: number;
  autonomyDays: number;
  batteryChemistry?: BatteryChemistry;
  batteryEfficiency?: number;
  reserveSoc?: number;
  generatorMinLoading?: number;
  acceptableUnmetLoadPercent?: number;
  reserveMarginPercent?: number;
  moduleType?: "topcon" | "mono-perc" | "hjt";
  dcAcRatio?: number;
  degradationPercent?: number;
  batteryLifetimeYears?: number;
  generatorEnabled?: boolean;
  generatorAutoStartSoc?: number;
  generatorAutoStopSoc?: number;
  dispatchStrategy?: "pv-first" | "battery-first" | "diesel-reduction" | "reliability-first" | "economic-dispatch";
};

export type MicrogridAssumptions = {
  productiveLoadGrowthPercent: number;
  customerGrowthPercent: number;
  mvNetworkLengthKm?: number;
  poleCount?: number;
  lvNetworkLengthKm: number;
  transformerCount: number;
  transformerSizeKva: number;
  poleSpacingM: number;
  conductorType: string;
  lineLossPercent: number;
  diversityFactor: number;
  gridMode: MicrogridGridMode;
  gridImportLimitKw: number;
  gridExportLimitKw: number;
  exportAllowed: boolean;
  anchorCustomerDemandKwhDay: number;
  anchorCustomerTariffPerKwh: number;
  optimizationObjective?: "lowest-capex" | "lowest-tariff" | "highest-irr" | "highest-reliability" | "lowest-lcoe" | "balanced-design";
  minRenewablePercent?: number;
  maxDieselPercent?: number;
  minReliabilityPercent?: number;
  maxTariffPerKwh?: number;
};

export type FinancialAssumptions = {
  pvCostPerKwp: number;
  batteryCostPerKwh: number;
  inverterCostPerKw: number;
  generatorCostPerKva: number;
  distributionNetworkCost: number;
  epcPercent: number;
  developmentCost: number;
  annualOmPercent: number;
  dieselPricePerLitre: number;
  generatorFuelConsumptionLitrePerKwh: number;
  batteryReplacementYear: number;
  projectLifetimeYears: number;
  discountRate: number;
  targetTariffPerKwh: number;
  demandGrowthPercent: number;
  grantAmount?: number;
  subsidyPercent?: number;
  collectionEfficiency?: number;
  customerGrowthPercent?: number;
  anchorCustomerRevenue?: number;
  residentialTariffPerKwh?: number;
  commercialTariffPerKwh?: number;
  institutionalTariffPerKwh?: number;
  anchorLoadTariffPerKwh?: number;
  meterFee?: number;
  connectionCharge?: number;
  revenueGrowthPercent?: number;
  defaultRatePercent?: number;
};

export type ProjectModel = {
  setup: ProjectSetup;
  loads: LoadInput[];
  technical: TechnicalAssumptions;
  financial: FinancialAssumptions;
  microgrid?: MicrogridAssumptions;
};

export type HourlyPoint = {
  hour: number;
  label: string;
  loadKw: number;
  pvKw?: number;
  batterySocKwh?: number;
  batteryChargeKw?: number;
  batteryDischargeKw?: number;
  gridImportKw?: number;
  gridExportKw?: number;
  generatorKw?: number;
  curtailedKw?: number;
  unmetKw?: number;
};

export type LoadSummary = {
  dailyEnergyKwh: number;
  peakDemandKw: number;
  surgeDemandKw: number;
  daytimeLoadKwh: number;
  nighttimeLoadKwh: number;
  criticalLoadKwh: number;
  annualEnergyDemandKwh: number;
  averageHourlyLoadKw: number;
  profile24h: Array<{ hour: string; loadKw: number }>;
  hourlyProfile: HourlyPoint[];
};

export type SizingResult = {
  peakSunHours: number;
  pvKwp: number;
  batteryUsableKwh: number;
  batteryNominalKwh: number;
  inverterKw: number;
  generatorKva: number;
  pvAnnualGenerationKwh: number;
  batteryCyclesPerYear: number;
  dieselRuntimeHoursPerYear: number;
  renewableFraction: number;
  excessEnergyKwh: number;
  systemLossesKwh: number;
  reliabilityEstimate: number;
};

export type DispatchResult = {
  hourly: HourlyPoint[];
  pvServedKwh: number;
  batteryServedKwh: number;
  gridImportKwh: number;
  gridExportKwh: number;
  generatorKwh: number;
  curtailedKwh: number;
  unmetLoadKwh: number;
  dieselLitres: number;
  renewableFraction: number;
  reliability: number;
};

export type FinancialResult = {
  capex: {
    pv: number;
    battery: number;
    inverter: number;
    generator: number;
    distribution: number;
    epc: number;
    development: number;
    total: number;
  };
  annualOpex: number;
  dieselCost: number;
  batteryReplacementCost: number;
  annualRevenue: number;
  collectionLosses: number;
  cashFlows: Array<{ year: number; cashFlow: number; cumulative: number }>;
  npv: number;
  irr: number;
  paybackYears: number;
  lcoe: number;
  requiredTariff: number;
  ebitda: number;
};

export type MicrogridNetworkResult = {
  diversityFactor: number;
  diversifiedPeakKw: number;
  transformerCount: number;
  transformerSizeKva: number;
  totalTransformerCapacityKva: number;
  transformerLoadingPercent: number;
  lvNetworkLengthKm: number;
  poleCount: number;
  conductorType: string;
  distributionLossKwhYear: number;
  networkLossPercent: number;
  gridMode: MicrogridGridMode;
  gridImportLimitKw: number;
  gridExportLimitKw: number;
};

export type MicrogridGrowthPoint = {
  year: number;
  communityDemandKwh: number;
  customers: number;
  revenue: number;
};

export type Warning = {
  severity: WarningSeverity;
  message: string;
};
