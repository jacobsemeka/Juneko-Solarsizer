import { z } from "zod";
import type { LoadInput, ProjectModel } from "@/lib/types";

export const microgridFormSchema = z.object({
  name: z.string().min(2),
  country: z.string().min(2),
  state: z.string().min(2),
  community: z.string().min(2),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  microgridType: z.enum(["village", "industrial-cluster", "campus", "estate", "mini-industrial-park", "agricultural-community"]),
  gridAvailability: z.enum(["off-grid", "weak-grid", "grid-connected", "future-grid-arrival"]),
  targetReliability: z.coerce.number().refine((value) => [95, 97, 98, 99, 99.5].includes(value)),
  exchangeRate: z.coerce.number().positive(),
  tier1Customers: z.coerce.number().min(0),
  tier1KwhDay: z.coerce.number().min(0),
  tier2Customers: z.coerce.number().min(0),
  tier2KwhDay: z.coerce.number().min(0),
  tier3Customers: z.coerce.number().min(0),
  tier3KwhDay: z.coerce.number().min(0),
  tier4Customers: z.coerce.number().min(0),
  tier4KwhDay: z.coerce.number().min(0),
  tier5Customers: z.coerce.number().min(0),
  tier5KwhDay: z.coerce.number().min(0),
  shops: z.coerce.number().min(0),
  restaurants: z.coerce.number().min(0),
  barbers: z.coerce.number().min(0),
  clinics: z.coerce.number().min(0),
  schools: z.coerce.number().min(0),
  mosques: z.coerce.number().min(0),
  churches: z.coerce.number().min(0),
  townHalls: z.coerce.number().min(0),
  coldRooms: z.coerce.number().min(0),
  ictCenters: z.coerce.number().min(0),
  waterVendors: z.coerce.number().min(0),
  waterPumps: z.coerce.number().min(0),
  millingMachines: z.coerce.number().min(0),
  weldingLoads: z.coerce.number().min(0),
  cassavaProcessing: z.coerce.number().min(0),
  agriculturalProcessing: z.coerce.number().min(0),
  streetLights: z.coerce.number().min(0),
  telecomSystems: z.coerce.number().min(0),
  hospitalAnchorLoads: z.coerce.number().min(0),
  factoryAnchorLoads: z.coerce.number().min(0),
  coldRoomClusters: z.coerce.number().min(0),
  residentialGrowthPercent: z.coerce.number().min(0).max(0.3),
  commercialGrowthPercent: z.coerce.number().min(0).max(0.3),
  anchorGrowthPercent: z.coerce.number().min(0).max(0.3),
  productiveLoadGrowthPercent: z.coerce.number().min(0).max(0.3),
  customerGrowthPercent: z.coerce.number().min(0).max(0.3),
  networkLengthKm: z.coerce.number().min(0),
  lvNetworkLengthKm: z.coerce.number().min(0),
  mvNetworkLengthKm: z.coerce.number().min(0),
  transformerCount: z.coerce.number().min(0),
  transformerSizeKva: z.coerce.number().min(0),
  poleCount: z.coerce.number().min(0),
  poleSpacingM: z.coerce.number().min(10).max(100),
  conductorType: z.string().min(2),
  targetNetworkLossPercent: z.coerce.number().min(0).max(25),
  lineLossPercent: z.coerce.number().min(0).max(0.25),
  diversityFactor: z.coerce.number().min(0.4).max(1),
  gridMode: z.enum(["isolated", "interconnected"]),
  gridImportLimitKw: z.coerce.number().min(0),
  gridExportLimitKw: z.coerce.number().min(0),
  exportAllowed: z.preprocess((value) => value === true || value === "true", z.boolean()),
  anchorCustomerDemandKwhDay: z.coerce.number().min(0),
  anchorCustomerTariffPerKwh: z.coerce.number().min(0),
  optimizationObjective: z.enum(["lowest-capex", "lowest-tariff", "highest-irr", "highest-reliability", "lowest-lcoe", "balanced-design"]),
  minRenewablePercent: z.coerce.number().min(0).max(100),
  maxDieselPercent: z.coerce.number().min(0).max(100),
  minReliabilityPercent: z.coerce.number().min(0).max(100),
  maxTariffPerKwh: z.coerce.number().min(0),
  peakSunHoursOverride: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.coerce.number().min(3).max(7).optional()
  ),
  performanceRatio: z.coerce.number().min(0.55).max(0.9),
  moduleType: z.enum(["topcon", "mono-perc", "hjt"]),
  dcAcRatio: z.coerce.number().min(0.8).max(1.6),
  degradationPercent: z.coerce.number().min(0).max(3),
  depthOfDischarge: z.coerce.number().min(0.45).max(0.95),
  autonomyDays: z.coerce.number().min(0.25).max(5),
  inverterSafetyFactor: z.coerce.number().min(1).max(2),
  powerFactor: z.coerce.number().min(0.6).max(1),
  batteryChemistry: z.enum(["lfp", "nmc", "lead-acid"]),
  reserveSoc: z.coerce.number().min(0).max(0.6),
  batteryLifetimeYears: z.coerce.number().min(1).max(25),
  generatorEnabled: z.preprocess((value) => value === true || value === "true", z.boolean()),
  generatorAutoStartSoc: z.coerce.number().min(0).max(1),
  generatorAutoStopSoc: z.coerce.number().min(0).max(1),
  dispatchStrategy: z.enum(["pv-first", "battery-first", "diesel-reduction", "reliability-first", "economic-dispatch"]),
  distributionLosses: z.coerce.number().min(0).max(0.25),
  acceptableUnmetLoadPercent: z.coerce.number().min(0).max(10),
  reserveMarginPercent: z.coerce.number().min(0).max(60),
  pvCostPerKwp: z.coerce.number().positive(),
  batteryCostPerKwh: z.coerce.number().positive(),
  inverterCostPerKw: z.coerce.number().positive(),
  generatorCostPerKva: z.coerce.number().positive(),
  distributionNetworkCost: z.coerce.number().min(0),
  epcPercent: z.coerce.number().min(0).max(0.5),
  developmentCost: z.coerce.number().min(0),
  annualOmPercent: z.coerce.number().min(0).max(0.2),
  dieselPricePerLitre: z.coerce.number().positive(),
  fuelConsumption: z.coerce.number().positive(),
  batteryReplacementYear: z.coerce.number().min(1).max(25),
  projectLifetimeYears: z.coerce.number().min(5).max(30),
  discountRate: z.coerce.number().min(0).max(0.5),
  targetTariffPerKwh: z.coerce.number().positive(),
  residentialTariffPerKwh: z.coerce.number().positive(),
  commercialTariffPerKwh: z.coerce.number().positive(),
  institutionalTariffPerKwh: z.coerce.number().positive(),
  anchorLoadTariffPerKwh: z.coerce.number().positive(),
  meterFee: z.coerce.number().min(0),
  connectionCharge: z.coerce.number().min(0),
  revenueGrowthPercent: z.coerce.number().min(0).max(0.3),
  defaultRatePercent: z.coerce.number().min(0).max(0.5),
  demandGrowthPercent: z.coerce.number().min(0).max(0.2),
  collectionEfficiency: z.coerce.number().min(0.4).max(1)
    ,
  grantAmount: z.coerce.number().min(0),
  subsidyPercent: z.coerce.number().min(0).max(0.9)
});

export type MicrogridFormValues = z.infer<typeof microgridFormSchema>;
export type MicrogridFormInput = z.input<typeof microgridFormSchema>;

export function projectToForm(project: ProjectModel): MicrogridFormValues {
  const find = (id: string) => project.loads.find((load) => load.id === id);
  const households = find("households");
  const householdCount = households?.quantity ?? 250;
  const tierSplit = splitHouseholds(householdCount);
  return {
    name: project.setup.name,
    country: project.setup.country ?? "Nigeria",
    state: project.setup.state,
    community: project.setup.community,
    latitude: project.setup.latitude,
    longitude: project.setup.longitude,
    microgridType: setupToMicrogridType(project),
    gridAvailability: project.setup.gridAvailability,
    targetReliability: project.setup.targetReliability,
    exchangeRate: project.setup.exchangeRate,
    tier1Customers: find("res-tier-1")?.quantity ?? tierSplit[0],
    tier1KwhDay: dailyKwh(find("res-tier-1")) ?? 0.6,
    tier2Customers: find("res-tier-2")?.quantity ?? tierSplit[1],
    tier2KwhDay: dailyKwh(find("res-tier-2")) ?? 1.2,
    tier3Customers: find("res-tier-3")?.quantity ?? tierSplit[2],
    tier3KwhDay: dailyKwh(find("res-tier-3")) ?? 2.4,
    tier4Customers: find("res-tier-4")?.quantity ?? tierSplit[3],
    tier4KwhDay: dailyKwh(find("res-tier-4")) ?? 4,
    tier5Customers: find("res-tier-5")?.quantity ?? tierSplit[4],
    tier5KwhDay: dailyKwh(find("res-tier-5")) ?? 7,
    shops: find("shops")?.quantity ?? 0,
    restaurants: find("restaurants")?.quantity ?? 0,
    barbers: find("barbers")?.quantity ?? 0,
    clinics: find("clinic")?.quantity ?? 0,
    schools: find("school")?.quantity ?? 0,
    mosques: find("mosque")?.quantity ?? 0,
    churches: find("church")?.quantity ?? 0,
    townHalls: find("town-hall")?.quantity ?? 0,
    coldRooms: find("cold-rooms")?.quantity ?? 0,
    ictCenters: find("ict-centers")?.quantity ?? 0,
    waterVendors: find("water-vendors")?.quantity ?? 0,
    waterPumps: find("water-pumps")?.quantity ?? 0,
    millingMachines: find("milling")?.quantity ?? 0,
    weldingLoads: find("welding")?.quantity ?? 0,
    cassavaProcessing: find("cassava-processing")?.quantity ?? 0,
    agriculturalProcessing: find("agricultural-processing")?.quantity ?? 0,
    streetLights: find("street-lights")?.quantity ?? 0,
    telecomSystems: find("telecom")?.quantity ?? 0,
    hospitalAnchorLoads: find("hospital-anchor")?.quantity ?? 0,
    factoryAnchorLoads: find("factory-anchor")?.quantity ?? 0,
    coldRoomClusters: find("cold-room-cluster")?.quantity ?? 0,
    residentialGrowthPercent: project.microgrid?.customerGrowthPercent ?? project.financial.customerGrowthPercent ?? 0.04,
    commercialGrowthPercent: project.financial.demandGrowthPercent ?? 0.03,
    anchorGrowthPercent: project.microgrid?.productiveLoadGrowthPercent ?? 0.06,
    productiveLoadGrowthPercent: project.microgrid?.productiveLoadGrowthPercent ?? 0.06,
    customerGrowthPercent: project.microgrid?.customerGrowthPercent ?? project.financial.customerGrowthPercent ?? 0.04,
    networkLengthKm: (project.microgrid?.lvNetworkLengthKm ?? 0) + (project.microgrid?.mvNetworkLengthKm ?? 0),
    lvNetworkLengthKm: project.microgrid?.lvNetworkLengthKm ?? 0,
    mvNetworkLengthKm: project.microgrid?.mvNetworkLengthKm ?? 0,
    transformerCount: project.microgrid?.transformerCount ?? 1,
    transformerSizeKva: project.microgrid?.transformerSizeKva ?? 200,
    poleCount: project.microgrid?.poleCount ?? Math.ceil(((project.microgrid?.lvNetworkLengthKm ?? 0) * 1000) / Math.max(project.microgrid?.poleSpacingM ?? 45, 1)),
    poleSpacingM: project.microgrid?.poleSpacingM ?? 45,
    conductorType: project.microgrid?.conductorType ?? "50 mm2 ACSR LV bundle",
    targetNetworkLossPercent: (project.microgrid?.lineLossPercent ?? project.technical.distributionLosses) * 100,
    lineLossPercent: project.microgrid?.lineLossPercent ?? project.technical.distributionLosses,
    diversityFactor: project.microgrid?.diversityFactor ?? 0.75,
    gridMode: project.microgrid?.gridMode ?? (project.setup.gridAvailability === "off-grid" || project.setup.gridAvailability === "future-grid-arrival" ? "isolated" : "interconnected"),
    gridImportLimitKw: project.microgrid?.gridImportLimitKw ?? 0,
    gridExportLimitKw: project.microgrid?.gridExportLimitKw ?? 0,
    exportAllowed: project.microgrid?.exportAllowed ?? false,
    anchorCustomerDemandKwhDay: project.microgrid?.anchorCustomerDemandKwhDay ?? 0,
    anchorCustomerTariffPerKwh: project.microgrid?.anchorCustomerTariffPerKwh ?? project.financial.targetTariffPerKwh,
    optimizationObjective: project.microgrid?.optimizationObjective ?? "balanced-design",
    minRenewablePercent: project.microgrid?.minRenewablePercent ?? 90,
    maxDieselPercent: project.microgrid?.maxDieselPercent ?? 10,
    minReliabilityPercent: project.microgrid?.minReliabilityPercent ?? project.setup.targetReliability,
    maxTariffPerKwh: project.microgrid?.maxTariffPerKwh ?? 600,
    peakSunHoursOverride: project.setup.peakSunHoursOverride,
    performanceRatio: project.technical.performanceRatio,
    moduleType: project.technical.moduleType ?? "topcon",
    dcAcRatio: project.technical.dcAcRatio ?? 1.2,
    degradationPercent: project.technical.degradationPercent ?? 0.5,
    depthOfDischarge: project.technical.depthOfDischarge,
    autonomyDays: project.technical.autonomyDays,
    inverterSafetyFactor: project.technical.inverterSafetyFactor,
    powerFactor: project.technical.powerFactor,
    batteryChemistry: project.technical.batteryChemistry ?? "lfp",
    reserveSoc: project.technical.reserveSoc ?? 0.15,
    batteryLifetimeYears: project.technical.batteryLifetimeYears ?? project.financial.batteryReplacementYear,
    generatorEnabled: project.technical.generatorEnabled ?? true,
    generatorAutoStartSoc: project.technical.generatorAutoStartSoc ?? 0.2,
    generatorAutoStopSoc: project.technical.generatorAutoStopSoc ?? 0.8,
    dispatchStrategy: project.technical.dispatchStrategy ?? "reliability-first",
    distributionLosses: project.technical.distributionLosses,
    acceptableUnmetLoadPercent: project.technical.acceptableUnmetLoadPercent ?? 1,
    reserveMarginPercent: project.technical.reserveMarginPercent ?? 20,
    pvCostPerKwp: project.financial.pvCostPerKwp,
    batteryCostPerKwh: project.financial.batteryCostPerKwh,
    inverterCostPerKw: project.financial.inverterCostPerKw,
    generatorCostPerKva: project.financial.generatorCostPerKva,
    distributionNetworkCost: project.financial.distributionNetworkCost,
    epcPercent: project.financial.epcPercent,
    developmentCost: project.financial.developmentCost,
    annualOmPercent: project.financial.annualOmPercent,
    dieselPricePerLitre: project.financial.dieselPricePerLitre,
    fuelConsumption: project.financial.generatorFuelConsumptionLitrePerKwh,
    batteryReplacementYear: project.financial.batteryReplacementYear,
    projectLifetimeYears: project.financial.projectLifetimeYears,
    discountRate: project.financial.discountRate,
    targetTariffPerKwh: project.financial.targetTariffPerKwh,
    residentialTariffPerKwh: project.financial.residentialTariffPerKwh ?? project.financial.targetTariffPerKwh,
    commercialTariffPerKwh: project.financial.commercialTariffPerKwh ?? Math.round(project.financial.targetTariffPerKwh * 1.15),
    institutionalTariffPerKwh: project.financial.institutionalTariffPerKwh ?? project.financial.targetTariffPerKwh,
    anchorLoadTariffPerKwh: project.financial.anchorLoadTariffPerKwh ?? project.microgrid?.anchorCustomerTariffPerKwh ?? project.financial.targetTariffPerKwh,
    meterFee: project.financial.meterFee ?? 0,
    connectionCharge: project.financial.connectionCharge ?? 0,
    revenueGrowthPercent: project.financial.revenueGrowthPercent ?? project.financial.demandGrowthPercent,
    defaultRatePercent: project.financial.defaultRatePercent ?? 0.05,
    demandGrowthPercent: project.financial.demandGrowthPercent,
    collectionEfficiency: project.financial.collectionEfficiency ?? 0.9,
    grantAmount: project.financial.grantAmount ?? 0,
    subsidyPercent: project.financial.subsidyPercent ?? 0
  };
}

export function formToProject(values: MicrogridFormValues): ProjectModel {
  const networkLoss = values.targetNetworkLossPercent / 100;
  const lvNetworkLengthKm = values.lvNetworkLengthKm > 0 ? values.lvNetworkLengthKm : Math.max(0, values.networkLengthKm - values.mvNetworkLengthKm);
  const poleSpacingM = values.poleCount > 0 && values.networkLengthKm > 0
    ? Math.max(10, Math.min(100, (values.networkLengthKm * 1000) / values.poleCount))
    : values.poleSpacingM;
  const loads: LoadInput[] = [
    residentialTierLoad("res-tier-1", "Tier 1 households", values.tier1Customers, values.tier1KwhDay, 30, 70),
    residentialTierLoad("res-tier-2", "Tier 2 households", values.tier2Customers, values.tier2KwhDay, 35, 65),
    residentialTierLoad("res-tier-3", "Tier 3 households", values.tier3Customers, values.tier3KwhDay, 45, 55),
    residentialTierLoad("res-tier-4", "Tier 4 households", values.tier4Customers, values.tier4KwhDay, 55, 45),
    residentialTierLoad("res-tier-5", "Tier 5 households", values.tier5Customers, values.tier5KwhDay, 60, 40),
    { id: "shops", label: "Shops", category: "Commercial", quantity: values.shops, powerKw: 0.55, hoursPerDay: 10, daytimePercent: 78, nighttimePercent: 22 },
    { id: "restaurants", label: "Restaurants", category: "Commercial", quantity: values.restaurants, powerKw: 1.2, hoursPerDay: 12, daytimePercent: 65, nighttimePercent: 35 },
    { id: "barbers", label: "Barbers", category: "Commercial", quantity: values.barbers, powerKw: 0.75, hoursPerDay: 10, daytimePercent: 82, nighttimePercent: 18 },
    { id: "cold-rooms", label: "Cold rooms", category: "Commercial", quantity: values.coldRooms, powerKw: 4.5, hoursPerDay: 16, daytimePercent: 55, nighttimePercent: 45, critical: true },
    { id: "ict-centers", label: "ICT centers", category: "Commercial", quantity: values.ictCenters, powerKw: 1.8, hoursPerDay: 12, daytimePercent: 70, nighttimePercent: 30 },
    { id: "water-vendors", label: "Water vendors", category: "Commercial", quantity: values.waterVendors, powerKw: 1.5, hoursPerDay: 6, daytimePercent: 90, nighttimePercent: 10 },
    { id: "school", label: "School", category: "Institutional", quantity: values.schools, powerKw: 10, hoursPerDay: 7, daytimePercent: 95, nighttimePercent: 5 },
    { id: "clinic", label: "Clinic", category: "Institutional", quantity: values.clinics, powerKw: 8, hoursPerDay: 18, daytimePercent: 55, nighttimePercent: 45, critical: true },
    { id: "mosque", label: "Mosque", category: "Institutional", quantity: values.mosques, powerKw: 2, hoursPerDay: 6, daytimePercent: 45, nighttimePercent: 55 },
    { id: "church", label: "Church", category: "Institutional", quantity: values.churches, powerKw: 2, hoursPerDay: 5, daytimePercent: 70, nighttimePercent: 30 },
    { id: "town-hall", label: "Town hall", category: "Institutional", quantity: values.townHalls, powerKw: 3, hoursPerDay: 8, daytimePercent: 80, nighttimePercent: 20 },
    { id: "milling", label: "Rice mill", category: "Productive", quantity: values.millingMachines, powerKw: 5.5, hoursPerDay: 4, daytimePercent: 95, nighttimePercent: 5 },
    { id: "welding", label: "Welding", category: "Productive", quantity: values.weldingLoads, powerKw: 7, hoursPerDay: 3, daytimePercent: 85, nighttimePercent: 15 },
    { id: "water-pumps", label: "Water pump", category: "Productive", quantity: values.waterPumps, powerKw: 3.7, hoursPerDay: 4, daytimePercent: 90, nighttimePercent: 10 },
    { id: "cassava-processing", label: "Cassava processing", category: "Productive", quantity: values.cassavaProcessing, powerKw: 6, hoursPerDay: 5, daytimePercent: 88, nighttimePercent: 12 },
    { id: "agricultural-processing", label: "Agricultural processing", category: "Productive", quantity: values.agriculturalProcessing, powerKw: 4.5, hoursPerDay: 5, daytimePercent: 90, nighttimePercent: 10 },
    { id: "telecom", label: "Telecom tower", category: "Anchor", quantity: values.telecomSystems, powerKw: 1.2, hoursPerDay: 24, daytimePercent: 50, nighttimePercent: 50, critical: true },
    { id: "hospital-anchor", label: "Hospital", category: "Anchor", quantity: values.hospitalAnchorLoads, powerKw: 15, hoursPerDay: 24, daytimePercent: 55, nighttimePercent: 45, critical: true },
    { id: "factory-anchor", label: "Factory", category: "Anchor", quantity: values.factoryAnchorLoads, powerKw: 30, hoursPerDay: 10, daytimePercent: 82, nighttimePercent: 18 },
    { id: "cold-room-cluster", label: "Cold room cluster", category: "Anchor", quantity: values.coldRoomClusters, powerKw: 12, hoursPerDay: 18, daytimePercent: 55, nighttimePercent: 45, critical: true },
    { id: "street-lights", label: "Street lights", category: "Community", quantity: values.streetLights, powerKw: 0.06, hoursPerDay: 12, daytimePercent: 0, nighttimePercent: 100, critical: true }
  ];

  return {
    setup: {
      name: values.name,
      country: values.country,
      state: values.state,
      community: values.community,
      latitude: values.latitude,
      longitude: values.longitude,
      projectType: microgridTypeToProjectType(values.microgridType),
      gridAvailability: values.gridAvailability,
      customerType: microgridTypeToCustomerType(values.microgridType),
      targetReliability: values.targetReliability as 95 | 97 | 98 | 99 | 99.5,
      currency: "NGN",
      exchangeRate: values.exchangeRate,
      projectLifetimeYears: values.projectLifetimeYears,
      discountRate: values.discountRate,
      peakSunHoursOverride: values.peakSunHoursOverride
    },
    loads,
    technical: {
      performanceRatio: values.performanceRatio,
      moduleType: values.moduleType,
      dcAcRatio: values.dcAcRatio,
      degradationPercent: values.degradationPercent,
      depthOfDischarge: values.depthOfDischarge,
      inverterSafetyFactor: values.inverterSafetyFactor,
      powerFactor: values.powerFactor,
      distributionLosses: networkLoss,
      autonomyDays: values.autonomyDays,
      batteryChemistry: values.batteryChemistry,
      batteryEfficiency: values.batteryChemistry === "lead-acid" ? 0.82 : values.batteryChemistry === "nmc" ? 0.9 : 0.92,
      reserveSoc: values.reserveSoc,
      batteryLifetimeYears: values.batteryLifetimeYears,
      generatorEnabled: values.generatorEnabled,
      generatorAutoStartSoc: values.generatorAutoStartSoc,
      generatorAutoStopSoc: values.generatorAutoStopSoc,
      dispatchStrategy: values.dispatchStrategy,
      acceptableUnmetLoadPercent: values.acceptableUnmetLoadPercent,
      reserveMarginPercent: values.reserveMarginPercent
    },
    financial: {
      pvCostPerKwp: values.pvCostPerKwp,
      batteryCostPerKwh: values.batteryCostPerKwh,
      inverterCostPerKw: values.inverterCostPerKw,
      generatorCostPerKva: values.generatorCostPerKva,
      distributionNetworkCost: values.distributionNetworkCost,
      epcPercent: values.epcPercent,
      developmentCost: values.developmentCost,
      annualOmPercent: values.annualOmPercent,
      dieselPricePerLitre: values.dieselPricePerLitre,
      generatorFuelConsumptionLitrePerKwh: values.fuelConsumption,
      batteryReplacementYear: values.batteryReplacementYear,
      projectLifetimeYears: values.projectLifetimeYears,
      discountRate: values.discountRate,
      targetTariffPerKwh: effectiveTariffFromLoads(loads, values),
      demandGrowthPercent: values.revenueGrowthPercent,
      collectionEfficiency: values.collectionEfficiency * (1 - values.defaultRatePercent),
      grantAmount: values.grantAmount,
      subsidyPercent: values.subsidyPercent,
      customerGrowthPercent: values.residentialGrowthPercent,
      residentialTariffPerKwh: values.residentialTariffPerKwh,
      commercialTariffPerKwh: values.commercialTariffPerKwh,
      institutionalTariffPerKwh: values.institutionalTariffPerKwh,
      anchorLoadTariffPerKwh: values.anchorLoadTariffPerKwh,
      meterFee: values.meterFee,
      connectionCharge: values.connectionCharge,
      revenueGrowthPercent: values.revenueGrowthPercent,
      defaultRatePercent: values.defaultRatePercent
    },
    microgrid: {
      productiveLoadGrowthPercent: values.anchorGrowthPercent,
      customerGrowthPercent: values.residentialGrowthPercent,
      lvNetworkLengthKm,
      mvNetworkLengthKm: values.mvNetworkLengthKm,
      transformerCount: values.transformerCount,
      transformerSizeKva: values.transformerSizeKva,
      poleCount: values.poleCount,
      poleSpacingM,
      conductorType: values.conductorType,
      lineLossPercent: networkLoss,
      diversityFactor: values.diversityFactor,
      gridMode: values.gridMode,
      gridImportLimitKw: values.gridImportLimitKw,
      gridExportLimitKw: values.gridExportLimitKw,
      exportAllowed: values.exportAllowed,
      anchorCustomerDemandKwhDay: values.anchorCustomerDemandKwhDay,
      anchorCustomerTariffPerKwh: values.anchorLoadTariffPerKwh,
      optimizationObjective: values.optimizationObjective,
      minRenewablePercent: values.minRenewablePercent,
      maxDieselPercent: values.maxDieselPercent,
      minReliabilityPercent: values.minReliabilityPercent,
      maxTariffPerKwh: values.maxTariffPerKwh
    }
  };
}

function setupToMicrogridType(project: ProjectModel): MicrogridFormValues["microgridType"] {
  if (project.setup.customerType === "industrial-park") return "industrial-cluster";
  if (project.setup.customerType === "school") return "campus";
  if (project.setup.customerType === "estate") return "estate";
  if (project.setup.customerType === "mini-industrial-park") return "mini-industrial-park";
  if (project.setup.customerType === "agricultural-community" || project.setup.customerType === "farm") return "agricultural-community";
  return "village";
}

function microgridTypeToProjectType(type: MicrogridFormValues["microgridType"]): ProjectModel["setup"]["projectType"] {
  if (type === "industrial-cluster" || type === "campus" || type === "estate" || type === "mini-industrial-park") return "ci-microgrid";
  return "isolated-mini-grid";
}

function microgridTypeToCustomerType(type: MicrogridFormValues["microgridType"]): NonNullable<ProjectModel["setup"]["customerType"]> {
  if (type === "industrial-cluster") return "industrial-park";
  if (type === "campus") return "school";
  if (type === "estate") return "estate";
  if (type === "mini-industrial-park") return "mini-industrial-park";
  if (type === "agricultural-community") return "agricultural-community";
  return "rural-village";
}

function dailyKwh(load?: LoadInput) {
  return load ? load.powerKw * load.hoursPerDay : undefined;
}

function splitHouseholds(total: number) {
  const tier1 = Math.round(total * 0.4);
  const tier2 = Math.round(total * 0.32);
  const tier3 = Math.round(total * 0.16);
  const tier4 = Math.round(total * 0.08);
  const tier5 = Math.max(0, total - tier1 - tier2 - tier3 - tier4);
  return [tier1, tier2, tier3, tier4, tier5] as const;
}

function residentialTierLoad(id: string, label: string, quantity: number, kwhDay: number, daytimePercent: number, nighttimePercent: number): LoadInput {
  return {
    id,
    label,
    category: "Residential",
    quantity,
    powerKw: kwhDay / 7,
    hoursPerDay: 7,
    daytimePercent,
    nighttimePercent,
    critical: true
  };
}

function effectiveTariffFromLoads(loads: LoadInput[], values: MicrogridFormValues) {
  const pricedEnergy = loads.reduce((sum, load) => {
    if (load.category === "Anchor") return sum;
    return sum + load.quantity * load.powerKw * load.hoursPerDay;
  }, 0);
  const pricedRevenue = loads.reduce((sum, load) => {
    if (load.category === "Anchor") return sum;
    const tariff = load.category === "Commercial" || load.category === "Productive"
      ? values.commercialTariffPerKwh
      : load.category === "Institutional" || load.category === "Community"
        ? values.institutionalTariffPerKwh
        : values.residentialTariffPerKwh;
    return sum + load.quantity * load.powerKw * load.hoursPerDay * tariff;
  }, 0);
  return pricedEnergy > 0 ? pricedRevenue / pricedEnergy : values.residentialTariffPerKwh;
}
