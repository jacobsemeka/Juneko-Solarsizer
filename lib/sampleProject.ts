import type { ProjectModel } from "./types";

export const sampleProject: ProjectModel = {
  setup: {
    name: "Rural Mini-grid Pilot",
    state: "Kano",
    community: "Kura Cluster",
    latitude: 11.78,
    longitude: 8.53,
    projectType: "isolated-mini-grid",
    gridAvailability: "off-grid",
    targetReliability: 98,
    currency: "NGN",
    exchangeRate: 1500
  },
  loads: [
    { id: "households", label: "Households", quantity: 250, powerKw: 0.18, hoursPerDay: 7, daytimePercent: 35, nighttimePercent: 65 },
    { id: "shops", label: "Shops/MSMEs", quantity: 30, powerKw: 0.55, hoursPerDay: 10, daytimePercent: 78, nighttimePercent: 22 },
    { id: "clinic", label: "Clinic", quantity: 1, powerKw: 8, hoursPerDay: 18, daytimePercent: 55, nighttimePercent: 45 },
    { id: "school", label: "School", quantity: 1, powerKw: 10, hoursPerDay: 7, daytimePercent: 95, nighttimePercent: 5 },
    { id: "cold-rooms", label: "Cold rooms", quantity: 2, powerKw: 4.5, hoursPerDay: 16, daytimePercent: 55, nighttimePercent: 45 },
    { id: "water-pumps", label: "Water pumps", quantity: 3, powerKw: 3.7, hoursPerDay: 4, daytimePercent: 90, nighttimePercent: 10 },
    { id: "milling", label: "Milling machines", quantity: 4, powerKw: 5.5, hoursPerDay: 4, daytimePercent: 95, nighttimePercent: 5 },
    { id: "welding", label: "Welding loads", quantity: 3, powerKw: 7, hoursPerDay: 3, daytimePercent: 85, nighttimePercent: 15 },
    { id: "street-lights", label: "Street lights", quantity: 80, powerKw: 0.06, hoursPerDay: 12, daytimePercent: 0, nighttimePercent: 100 }
  ],
  technical: {
    performanceRatio: 0.78,
    depthOfDischarge: 0.8,
    inverterSafetyFactor: 1.25,
    powerFactor: 0.8,
    distributionLosses: 0.07,
    autonomyDays: 1,
    acceptableUnmetLoadPercent: 1,
    reserveMarginPercent: 20
  },
  financial: {
    pvCostPerKwp: 680000,
    batteryCostPerKwh: 360000,
    inverterCostPerKw: 190000,
    generatorCostPerKva: 130000,
    distributionNetworkCost: 85000000,
    epcPercent: 0.14,
    developmentCost: 35000000,
    annualOmPercent: 0.035,
    dieselPricePerLitre: 1250,
    generatorFuelConsumptionLitrePerKwh: 0.28,
    batteryReplacementYear: 8,
    projectLifetimeYears: 20,
    discountRate: 0.16,
    targetTariffPerKwh: 450,
    demandGrowthPercent: 0.03,
    grantAmount: 0,
    subsidyPercent: 0,
    collectionEfficiency: 0.9,
    customerGrowthPercent: 0.04
  },
  microgrid: {
    productiveLoadGrowthPercent: 0.06,
    customerGrowthPercent: 0.04,
    lvNetworkLengthKm: 4.8,
    transformerCount: 2,
    transformerSizeKva: 200,
    poleSpacingM: 45,
    conductorType: "50 mm2 ACSR LV bundle",
    lineLossPercent: 0.07,
    diversityFactor: 0.72,
    gridMode: "isolated",
    gridImportLimitKw: 0,
    gridExportLimitKw: 0,
    exportAllowed: false,
    anchorCustomerDemandKwhDay: 120,
    anchorCustomerTariffPerKwh: 520
  }
};
