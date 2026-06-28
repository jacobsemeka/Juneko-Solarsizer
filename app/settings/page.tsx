"use client";

import { useState } from "react";

const defaultRegionalDefaults = {
  country: "Nigeria",
  state: "Kano",
  currency: "NGN",
  exchangeRate: 1620,
  inflationRate: 28,
  interestRate: 26
};

const nigerianStates = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Federal Capital Territory, Abuja",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara"
];

const solarMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const northernSolarStates = ["Bauchi", "Borno", "Gombe", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Sokoto", "Yobe", "Zamfara"];
const middleBeltSolarStates = ["Adamawa", "Benue", "Federal Capital Territory, Abuja", "Kogi", "Kwara", "Nasarawa", "Niger", "Plateau", "Taraba"];

const regionalSolarProfiles = {
  "Northern Nigeria": {
    peakSunHours: 5.9,
    temperature: 34,
    performanceRatio: 0.78,
    monthlyIrradiation: [5.8, 6.1, 6.3, 6.2, 5.9, 5.4, 5.1, 5.0, 5.3, 5.7, 5.9, 5.8]
  },
  "Middle Belt": {
    peakSunHours: 5.4,
    temperature: 31,
    performanceRatio: 0.78,
    monthlyIrradiation: [5.5, 5.7, 5.9, 5.6, 5.2, 4.8, 4.5, 4.4, 4.8, 5.2, 5.5, 5.6]
  },
  "Southern Nigeria": {
    peakSunHours: 4.4,
    temperature: 30,
    performanceRatio: 0.76,
    monthlyIrradiation: [4.7, 4.9, 4.8, 4.5, 4.1, 3.7, 3.5, 3.6, 3.9, 4.2, 4.5, 4.6]
  }
};

function getSolarRegion(state: string) {
  if (northernSolarStates.includes(state)) return "Northern Nigeria";
  if (middleBeltSolarStates.includes(state)) return "Middle Belt";
  return "Southern Nigeria";
}

function getDefaultSolarResource(state: string) {
  const region = getSolarRegion(state);
  return {
    state,
    region,
    ...regionalSolarProfiles[region as keyof typeof regionalSolarProfiles]
  };
}

type EquipmentCategory = "PV Modules" | "Inverters" | "Batteries" | "Generators";
type EquipmentRecord = { id: string; [key: string]: string };
type EquipmentLibrary = Record<EquipmentCategory, EquipmentRecord[]>;
type CostCategory = "PV Costs" | "Battery Costs" | "Generator Costs" | "Distribution Costs";
type CostRecord = { id: string; item: string; unit: string; unitCost: string; currency: string; notes: string };
type CostLibrary = Record<CostCategory, CostRecord[]>;
type TariffCategory = "Grid Tariffs" | "Mini-grid Tariffs" | "Diesel Library";
type TariffRecord = { id: string; item: string; unit: string; value: string; currency: string; notes: string };
type TariffLibrary = Record<TariffCategory, TariffRecord[]>;
type ScenarioCategory = "Grid-Tie" | "Hybrid" | "Off-grid" | "Microgrid";
type ScenarioDefaultRecord = { id: string; assumption: string; unit: string; value: string; inputType: "number" | "select"; options?: string[]; notes: string };
type ScenarioDefaultsLibrary = Record<ScenarioCategory, ScenarioDefaultRecord[]>;
type DesignStandardCategory = "Electrical Standards" | "Cable Sizing" | "Voltage Drop Limits" | "Battery Design Rules" | "Nigeria Compliance";
type DesignStandardRecord = {
  id: string;
  item: string;
  basis: string;
  value: string;
  unit: string;
  inputType: "number" | "select";
  options?: string[];
  notes: string;
};
type DesignStandardsLibrary = Record<DesignStandardCategory, DesignStandardRecord[]>;
type FinancialAssumptionRecord = {
  id: string;
  assumption: string;
  value: number;
  unit: string;
  source: string;
  notes: string;
  min: number;
  max: number;
  step: number;
};
type ReportTemplateCategory = "Technical Report" | "Executive Summary" | "Investor Report" | "Microgrid Feasibility Report";
type ReportTemplateRecord = {
  id: string;
  templateName: string;
  audience: string;
  defaultSections: string;
  exportFormat: string;
  status: string;
  notes: string;
};
type ReportTemplateCustomization = {
  companyName: string;
  logoPlaceholder: string;
  logoDataUrl: string;
  footerText: string;
  primaryColor: string;
  accentColor: string;
  preparedBy: string;
  defaultDisclaimer: string;
};
type OrganizationSettings = {
  companyName: string;
  workspaceName: string;
  logoPlaceholder: string;
  logoDataUrl: string;
  defaultCurrency: string;
  defaultRegion: string;
  users: number;
  roles: string;
  defaultRole: string;
  approvalOwner: string;
};
type ComplianceCategory = "NERC" | "REA" | "NEMSA" | "SON / NIS" | "DisCo / Grid" | "Environmental / Community";
type ComplianceRecord = {
  id: string;
  item: string;
  applicability: string;
  status: string;
  owner: string;
  notes: string;
};
type ComplianceLibrary = Record<ComplianceCategory, ComplianceRecord[]>;

const equipmentCategories: EquipmentCategory[] = ["PV Modules", "Inverters", "Batteries", "Generators"];

const equipmentColumns: Record<EquipmentCategory, string[]> = {
  "PV Modules": ["manufacturer", "model", "power", "efficiency", "cost"],
  Inverters: ["manufacturer", "model", "type", "ratedPower", "efficiency", "cost"],
  Batteries: ["manufacturer", "model", "chemistry", "capacity", "dod", "cycleLife", "cost"],
  Generators: ["manufacturer", "model", "fuel", "kva", "fuelConsumption", "cost"]
};

const defaultEquipmentLibrary: EquipmentLibrary = {
  "PV Modules": [
    { id: "pv-longi-620", manufacturer: "LONGi", model: "LR8-66HGD-620M", power: "620 W", efficiency: "23.0%", cost: "NGN 215/W" },
    { id: "pv-ja-585", manufacturer: "JA Solar", model: "JAM72D40-585", power: "585 W", efficiency: "22.6%", cost: "NGN 205/W" }
  ],
  Inverters: [
    { id: "inv-huawei-100", manufacturer: "Huawei", model: "SUN2000-100KTL", type: "Grid-tie", ratedPower: "100 kW", efficiency: "98.8%", cost: "NGN 46,000/kW" },
    { id: "inv-victron-15", manufacturer: "Victron", model: "Quattro 15kVA", type: "Hybrid", ratedPower: "12 kW", efficiency: "96.0%", cost: "NGN 78,000/kW" },
    { id: "inv-sungrow-50", manufacturer: "Sungrow", model: "SG50CX", type: "Grid-tie", ratedPower: "50 kW", efficiency: "98.7%", cost: "NGN 44,000/kW" }
  ],
  Batteries: [
    { id: "bat-byd-280", manufacturer: "BYD", model: "Battery-Box Commercial", chemistry: "LFP", capacity: "280 kWh", dod: "90%", cycleLife: "6000", cost: "NGN 158,000/kWh" },
    { id: "bat-catl-372", manufacturer: "CATL", model: "EnerOne", chemistry: "LFP", capacity: "372 kWh", dod: "90%", cycleLife: "8000", cost: "NGN 150,000/kWh" },
    { id: "bat-pylontech-14", manufacturer: "Pylontech", model: "US5000 rack", chemistry: "LFP", capacity: "14.4 kWh", dod: "90%", cycleLife: "6000", cost: "NGN 190,000/kWh" }
  ],
  Generators: [
    { id: "gen-perkins-100", manufacturer: "Perkins", model: "1104A-44TG2", fuel: "Diesel", kva: "100 kVA", fuelConsumption: "0.27 L/kWh", cost: "NGN 180,000/kVA" },
    { id: "gen-cummins-250", manufacturer: "Cummins", model: "C250D5", fuel: "Diesel", kva: "250 kVA", fuelConsumption: "0.25 L/kWh", cost: "NGN 165,000/kVA" },
    { id: "gen-fg-80", manufacturer: "FG Wilson", model: "P88-3", fuel: "Diesel", kva: "88 kVA", fuelConsumption: "0.28 L/kWh", cost: "NGN 170,000/kVA" }
  ]
};

const costCategories: CostCategory[] = ["PV Costs", "Battery Costs", "Generator Costs", "Distribution Costs"];

const defaultCostLibrary: CostLibrary = {
  "PV Costs": [
    { id: "pv-module", item: "Module", unit: "W", unitCost: "215", currency: "NGN", notes: "Tier 1 mono bifacial module planning cost" },
    { id: "pv-structure", item: "Structure", unit: "kWp", unitCost: "42000", currency: "NGN", notes: "Roof or ground mounting allowance" },
    { id: "pv-installation", item: "Installation", unit: "kWp", unitCost: "68000", currency: "NGN", notes: "Mechanical and electrical installation" }
  ],
  "Battery Costs": [
    { id: "battery-cell", item: "Battery", unit: "kWh", unitCost: "158000", currency: "NGN", notes: "LFP battery rack or cabinet" },
    { id: "battery-pcs", item: "PCS", unit: "kW", unitCost: "72000", currency: "NGN", notes: "Bidirectional inverter / PCS" },
    { id: "battery-container", item: "Container", unit: "system", unitCost: "28500000", currency: "NGN", notes: "Container, HVAC and fire suppression allowance" },
    { id: "battery-installation", item: "Installation", unit: "kWh", unitCost: "22000", currency: "NGN", notes: "Battery installation and commissioning" }
  ],
  "Generator Costs": [
    { id: "generator-set", item: "Generator", unit: "kVA", unitCost: "175000", currency: "NGN", notes: "Diesel genset supply cost" },
    { id: "generator-tank", item: "Fuel Tank", unit: "L", unitCost: "1850", currency: "NGN", notes: "Bulk diesel storage tank" },
    { id: "generator-installation", item: "Installation", unit: "kVA", unitCost: "28000", currency: "NGN", notes: "Civil works, cabling and commissioning" }
  ],
  "Distribution Costs": [
    { id: "distribution-poles", item: "Poles", unit: "unit", unitCost: "145000", currency: "NGN", notes: "Concrete or steel distribution pole" },
    { id: "distribution-transformers", item: "Transformers", unit: "kVA", unitCost: "38000", currency: "NGN", notes: "LV/MV distribution transformer allowance" },
    { id: "distribution-cables", item: "Cables", unit: "m", unitCost: "4200", currency: "NGN", notes: "Distribution cable planning cost" },
    { id: "distribution-meters", item: "Meters", unit: "unit", unitCost: "62000", currency: "NGN", notes: "Smart prepaid meter allowance" }
  ]
};

const tariffCategories: TariffCategory[] = ["Grid Tariffs", "Mini-grid Tariffs", "Diesel Library"];

const tariffItemOptions: Record<TariffCategory, string[]> = {
  "Grid Tariffs": ["Band A", "Band B", "Band C", "Band D", "Band E"],
  "Mini-grid Tariffs": ["Community Tariff", "Commercial Tariff", "Anchor Load Tariff"],
  "Diesel Library": ["Diesel Price", "Escalation Rate"]
};

const tariffUnitOptions = ["kWh", "L", "%/year", "month", "year"];

const tariffValueRanges: Record<TariffCategory, { min: number; max: number; step: number }> = {
  "Grid Tariffs": { min: 0, max: 500, step: 1 },
  "Mini-grid Tariffs": { min: 0, max: 1000, step: 1 },
  "Diesel Library": { min: 0, max: 3000, step: 1 }
};

const defaultTariffLibrary: TariffLibrary = {
  "Grid Tariffs": [
    { id: "grid-band-a", item: "Band A", unit: "kWh", value: "225", currency: "NGN", notes: "High availability grid tariff planning value" },
    { id: "grid-band-b", item: "Band B", unit: "kWh", value: "180", currency: "NGN", notes: "Medium-high availability tariff assumption" },
    { id: "grid-band-c", item: "Band C", unit: "kWh", value: "140", currency: "NGN", notes: "Medium availability tariff assumption" },
    { id: "grid-band-d", item: "Band D", unit: "kWh", value: "95", currency: "NGN", notes: "Low availability tariff assumption" },
    { id: "grid-band-e", item: "Band E", unit: "kWh", value: "70", currency: "NGN", notes: "Very low availability tariff assumption" }
  ],
  "Mini-grid Tariffs": [
    { id: "minigrid-community", item: "Community Tariff", unit: "kWh", value: "360", currency: "NGN", notes: "Residential and community customer planning tariff" },
    { id: "minigrid-commercial", item: "Commercial Tariff", unit: "kWh", value: "420", currency: "NGN", notes: "Shops, productive-use and C&I loads" },
    { id: "minigrid-anchor", item: "Anchor Load Tariff", unit: "kWh", value: "300", currency: "NGN", notes: "Anchor customer negotiated planning tariff" }
  ],
  "Diesel Library": [
    { id: "diesel-price", item: "Diesel Price", unit: "L", value: "1450", currency: "NGN", notes: "Retail diesel planning price" },
    { id: "diesel-escalation", item: "Escalation Rate", unit: "%/year", value: "12", currency: "NGN", notes: "Annual diesel price escalation assumption" }
  ]
};

const scenarioCategories: ScenarioCategory[] = ["Grid-Tie", "Hybrid", "Off-grid", "Microgrid"];

const scenarioAssumptionOptions: Record<ScenarioCategory, string[]> = {
  "Grid-Tie": ["PR", "DC/AC Ratio", "Degradation"],
  Hybrid: ["Battery Reserve", "Grid Priority", "Dispatch Logic"],
  "Off-grid": ["Autonomy", "Generator Start SOC", "Generator Stop SOC"],
  Microgrid: ["Collection Efficiency", "Demand Growth", "Diversity Factor"]
};

const scenarioUnitOptions = ["%", "ratio", "years", "days", "hours", "SOC %", "mode"];

const defaultScenarioDefaultsLibrary: ScenarioDefaultsLibrary = {
  "Grid-Tie": [
    { id: "gridtie-pr", assumption: "PR", unit: "%", value: "78", inputType: "number", notes: "Default performance ratio used for grid-tie PV yield" },
    { id: "gridtie-dcac", assumption: "DC/AC Ratio", unit: "ratio", value: "1.25", inputType: "number", notes: "Default DC oversizing relative to inverter AC capacity" },
    { id: "gridtie-degradation", assumption: "Degradation", unit: "%", value: "0.5", inputType: "number", notes: "Annual PV degradation assumption" }
  ],
  Hybrid: [
    { id: "hybrid-reserve", assumption: "Battery Reserve", unit: "SOC %", value: "20", inputType: "number", notes: "Minimum reserve state of charge for backup operation" },
    { id: "hybrid-grid-priority", assumption: "Grid Priority", unit: "mode", value: "PV first", inputType: "select", options: ["PV first", "Battery first", "Grid first", "Diesel first"], notes: "Default dispatch priority when grid is available" },
    { id: "hybrid-dispatch", assumption: "Dispatch Logic", unit: "mode", value: "Minimize diesel", inputType: "select", options: ["Minimize diesel", "Minimize grid import", "Backup reliability", "Lowest cost"], notes: "Default hybrid dispatch objective" }
  ],
  "Off-grid": [
    { id: "offgrid-autonomy", assumption: "Autonomy", unit: "hours", value: "36", inputType: "number", notes: "Default battery autonomy target" },
    { id: "offgrid-start-soc", assumption: "Generator Start SOC", unit: "SOC %", value: "25", inputType: "number", notes: "Generator starts when battery falls below this SOC" },
    { id: "offgrid-stop-soc", assumption: "Generator Stop SOC", unit: "SOC %", value: "80", inputType: "number", notes: "Generator stops after recharging battery to this SOC" }
  ],
  Microgrid: [
    { id: "microgrid-collection", assumption: "Collection Efficiency", unit: "%", value: "92", inputType: "number", notes: "Revenue collection efficiency for mini-grid planning" },
    { id: "microgrid-growth", assumption: "Demand Growth", unit: "%", value: "6", inputType: "number", notes: "Annual load growth planning assumption" },
    { id: "microgrid-diversity", assumption: "Diversity Factor", unit: "ratio", value: "0.85", inputType: "number", notes: "Coincidence and diversity allowance for shared network loads" }
  ]
};

const defaultOptimizationSettings = {
  objectiveFunction: "Lowest LCOE",
  reliabilityTarget: "99%",
  batteryReserve: "20%",
  maximumGeneratorRuntime: 500
};

const objectiveFunctionOptions = ["Lowest CAPEX", "Lowest LCOE", "Highest IRR", "Highest Renewable Fraction", "Lowest Diesel Usage", "Highest Reliability"];
const reliabilityTargetOptions = ["95%", "97%", "99%", "99.9%"];
const batteryReserveOptions = ["10%", "20%", "30%"];

const designStandardCategories: DesignStandardCategory[] = ["Electrical Standards", "Cable Sizing", "Voltage Drop Limits", "Battery Design Rules", "Nigeria Compliance"];

const designStandardItemOptions: Record<DesignStandardCategory, string[]> = {
  "Electrical Standards": ["IEC 60364", "IEC 62548", "IEC 62446", "IEC 62109", "IEC 61730", "NEC Reference", "VDE Reference"],
  "Cable Sizing": ["IEC 60364", "IEC 60287", "VDE 0298", "Conductor Material", "Ambient Correction", "Grouping Correction", "Installation Method"],
  "Voltage Drop Limits": ["PV String DC", "DC Main Cable", "AC Feeder", "Distribution Network", "Critical Load Circuit"],
  "Battery Design Rules": ["Maximum DoD", "Reserve SOC", "Minimum Autonomy", "C-rate Limit", "Cycle-life Target", "Battery Enclosure"],
  "Nigeria Compliance": ["NEMSA Inspection", "NEMSA Equipment Certification", "SON/NIS Product Compliance", "NERC Mini-grid Requirements", "DisCo Interconnection Review", "Nigerian Grid Code", "Nigerian Distribution Code"]
};

const designStandardBasisOptions = [
  "Required",
  "Reference",
  "Project-specific",
  "NEMSA",
  "SON/NIS",
  "NERC",
  "IEC",
  "DisCo",
  "Internal standard"
];

const designStandardUnitOptions = ["status", "%", "hours", "C-rate", "cycles", "standard", "code", "review"];

const designStandardValueOptions = ["Required", "Reference", "Compliant", "Project-specific", "Pending review", "Not applicable"];

const designStandardRanges: Partial<Record<string, { min: number; max: number; step: number }>> = {
  "PV String DC": { min: 0, max: 10, step: 0.1 },
  "DC Main Cable": { min: 0, max: 10, step: 0.1 },
  "AC Feeder": { min: 0, max: 10, step: 0.1 },
  "Distribution Network": { min: 0, max: 15, step: 0.1 },
  "Critical Load Circuit": { min: 0, max: 10, step: 0.1 },
  "Maximum DoD": { min: 0, max: 100, step: 1 },
  "Reserve SOC": { min: 0, max: 60, step: 1 },
  "Minimum Autonomy": { min: 0, max: 96, step: 1 },
  "C-rate Limit": { min: 0.1, max: 2, step: 0.05 },
  "Cycle-life Target": { min: 500, max: 10000, step: 100 }
};

const defaultDesignStandardsLibrary: DesignStandardsLibrary = {
  "Electrical Standards": [
    { id: "std-iec-60364", item: "IEC 60364", basis: "IEC", value: "Required", unit: "standard", inputType: "select", notes: "Low-voltage electrical installation design basis" },
    { id: "std-iec-62548", item: "IEC 62548", basis: "IEC", value: "Required", unit: "standard", inputType: "select", notes: "PV array design and installation basis" },
    { id: "std-iec-62446", item: "IEC 62446", basis: "IEC", value: "Required", unit: "standard", inputType: "select", notes: "PV system documentation, testing and commissioning basis" },
    { id: "std-iec-62109", item: "IEC 62109", basis: "IEC", value: "Required", unit: "standard", inputType: "select", notes: "Power converter safety reference for inverter selection" }
  ],
  "Cable Sizing": [
    { id: "cable-iec-60364", item: "IEC 60364", basis: "IEC", value: "Required", unit: "standard", inputType: "select", notes: "Cable sizing, protection and installation reference" },
    { id: "cable-iec-60287", item: "IEC 60287", basis: "IEC", value: "Reference", unit: "standard", inputType: "select", notes: "Cable current rating calculation reference" },
    { id: "cable-conductor", item: "Conductor Material", basis: "Project-specific", value: "Copper/Aluminium", unit: "review", inputType: "select", options: ["Copper", "Aluminium", "Copper/Aluminium"], notes: "Designer selects conductor material per project scope" },
    { id: "cable-installation", item: "Installation Method", basis: "Project-specific", value: "Project-specific", unit: "review", inputType: "select", notes: "Tray, conduit, buried or free-air method affects ampacity" }
  ],
  "Voltage Drop Limits": [
    { id: "vd-pv-string", item: "PV String DC", basis: "Internal standard", value: "1.5", unit: "%", inputType: "number", notes: "Target maximum voltage drop from string to combiner/inverter" },
    { id: "vd-dc-main", item: "DC Main Cable", basis: "Internal standard", value: "2", unit: "%", inputType: "number", notes: "Target maximum voltage drop on DC home run" },
    { id: "vd-ac-feeder", item: "AC Feeder", basis: "Internal standard", value: "3", unit: "%", inputType: "number", notes: "Target maximum AC feeder voltage drop" },
    { id: "vd-distribution", item: "Distribution Network", basis: "Project-specific", value: "5", unit: "%", inputType: "number", notes: "Mini-grid distribution allowance before detailed network study" }
  ],
  "Battery Design Rules": [
    { id: "battery-dod", item: "Maximum DoD", basis: "Internal standard", value: "80", unit: "%", inputType: "number", notes: "Maximum modeled depth of discharge" },
    { id: "battery-reserve-soc", item: "Reserve SOC", basis: "Internal standard", value: "20", unit: "%", inputType: "number", notes: "Minimum reserve state of charge" },
    { id: "battery-autonomy", item: "Minimum Autonomy", basis: "Project-specific", value: "24", unit: "hours", inputType: "number", notes: "Default autonomy floor before scenario-specific overrides" },
    { id: "battery-crate", item: "C-rate Limit", basis: "Internal standard", value: "0.5", unit: "C-rate", inputType: "number", notes: "Maximum sustained charge/discharge C-rate planning limit" },
    { id: "battery-cycle-life", item: "Cycle-life Target", basis: "Internal standard", value: "6000", unit: "cycles", inputType: "number", notes: "Minimum cycle-life target for battery library selection" }
  ],
  "Nigeria Compliance": [
    { id: "ng-nemsa-inspection", item: "NEMSA Inspection", basis: "NEMSA", value: "Required", unit: "status", inputType: "select", notes: "Electrical installation inspection, testing and certification checkpoint" },
    { id: "ng-nemsa-equipment", item: "NEMSA Equipment Certification", basis: "NEMSA", value: "Required", unit: "status", inputType: "select", notes: "Equipment approval/certification checkpoint for regulated electrical equipment" },
    { id: "ng-son-nis", item: "SON/NIS Product Compliance", basis: "SON/NIS", value: "Required", unit: "status", inputType: "select", notes: "Prefer equipment aligned with Nigerian Industrial Standards and recognized IEC references" },
    { id: "ng-nerc-mini-grid", item: "NERC Mini-grid Requirements", basis: "NERC", value: "Project-specific", unit: "review", inputType: "select", notes: "Permit, registration or regulatory review for mini-grid and interconnected mini-grid projects" },
    { id: "ng-disco-review", item: "DisCo Interconnection Review", basis: "DisCo", value: "Project-specific", unit: "review", inputType: "select", notes: "Required for grid-tie, hybrid and interconnected systems" },
    { id: "ng-distribution-code", item: "Nigerian Distribution Code", basis: "NERC", value: "Reference", unit: "code", inputType: "select", notes: "Distribution connection and operating reference where applicable" }
  ]
};

function getDefaultFinancialAssumptions(defaults: typeof defaultRegionalDefaults): FinancialAssumptionRecord[] {
  return [
    {
      id: "finance-project-lifetime",
      assumption: "Project Lifetime",
      value: 20,
      unit: "years",
      source: "Platform default",
      notes: "Planning life used for LCOE, payback and report outputs",
      min: 1,
      max: 30,
      step: 1
    },
    {
      id: "finance-discount-rate",
      assumption: "Discount Rate",
      value: 12,
      unit: "%",
      source: "Platform default",
      notes: "Simple discount rate for planning-level LCOE and payback context",
      min: 0,
      max: 35,
      step: 0.5
    },
    {
      id: "finance-inflation",
      assumption: "Inflation",
      value: defaults.inflationRate,
      unit: "%",
      source: "Regional default",
      notes: "Inherited Nigeria planning inflation assumption",
      min: 0,
      max: 60,
      step: 0.5
    },
    {
      id: "finance-debt-ratio",
      assumption: "Debt Ratio",
      value: 0,
      unit: "%",
      source: "User-defined",
      notes: "Optional debt share for high-level financing sensitivity",
      min: 0,
      max: 100,
      step: 5
    },
    {
      id: "finance-interest-rate",
      assumption: "Interest Rate",
      value: defaults.interestRate,
      unit: "%",
      source: "Regional default",
      notes: "Inherited Nigeria borrowing cost assumption",
      min: 0,
      max: 60,
      step: 0.5
    },
    {
      id: "finance-fx-rate",
      assumption: "FX Rate",
      value: defaults.exchangeRate,
      unit: "NGN/USD",
      source: "Regional default",
      notes: "Used when cost libraries or reports switch between NGN and USD",
      min: 1,
      max: 3000,
      step: 10
    },
    {
      id: "finance-opex-escalation",
      assumption: "OPEX Escalation",
      value: 8,
      unit: "%/year",
      source: "Platform default",
      notes: "Annual operating cost escalation for planning-level outputs",
      min: 0,
      max: 40,
      step: 0.5
    },
    {
      id: "finance-diesel-escalation",
      assumption: "Diesel Escalation",
      value: 12,
      unit: "%/year",
      source: "Tariff library default",
      notes: "Annual diesel price escalation used by diesel savings and LCOE checks",
      min: 0,
      max: 60,
      step: 0.5
    }
  ];
}

const reportTemplateCategories: ReportTemplateCategory[] = ["Technical Report", "Executive Summary", "Investor Report", "Microgrid Feasibility Report"];

const reportAudienceOptions = ["Engineering team", "Executive decision maker", "Investor / lender", "Regulator / community", "Implementation team"];
const reportFormatOptions = ["PDF", "PDF + Excel", "PDF + Executive Summary", "Excel", "Client package"];
const reportStatusOptions = ["Active", "Draft", "Internal only", "Archived"];

const defaultReportTemplates: Record<ReportTemplateCategory, ReportTemplateRecord> = {
  "Technical Report": {
    id: "report-technical",
    templateName: "Technical Report",
    audience: "Engineering team",
    defaultSections: "Recommended system, system architecture, sizing results, load profile, energy flow, monthly performance, battery analysis, validation, assumptions",
    exportFormat: "PDF + Excel",
    status: "Active",
    notes: "Detailed engineering report for design review and implementation planning"
  },
  "Executive Summary": {
    id: "report-executive",
    templateName: "Executive Summary",
    audience: "Executive decision maker",
    defaultSections: "Recommended system, project summary, key sizing results, economic snapshot, risks, next actions",
    exportFormat: "PDF",
    status: "Active",
    notes: "Short decision-ready report with minimal engineering detail"
  },
  "Investor Report": {
    id: "report-investor",
    templateName: "Investor Report",
    audience: "Investor / lender",
    defaultSections: "Project summary, CAPEX, LCOE, payback, tariff assumptions, sensitivity, risks, validation warnings",
    exportFormat: "PDF + Excel",
    status: "Draft",
    notes: "Investment-facing report focused on commercial assumptions and risk review"
  },
  "Microgrid Feasibility Report": {
    id: "report-microgrid",
    templateName: "Microgrid Feasibility Report",
    audience: "Regulator / community",
    defaultSections: "Load assessment, network topology, PV/BESS/generator sizing, tariff basis, reliability, diesel reduction, NERC/NEMSA notes",
    exportFormat: "Client package",
    status: "Active",
    notes: "Mini-grid feasibility report for rural electrification and stakeholder review"
  }
};

const defaultReportCustomization: ReportTemplateCustomization = {
  companyName: "Juneko Solarsizer",
  logoPlaceholder: "Use workspace logo",
  logoDataUrl: "",
  footerText: "Prepared for engineering review. Values are planning estimates until validated.",
  primaryColor: "#0d6b45",
  accentColor: "#f2b21b",
  preparedBy: "Emeka",
  defaultDisclaimer: "Sizing outputs depend on input assumptions, site data, equipment selection and field validation."
};

function getDefaultOrganizationSettings(defaults: typeof defaultRegionalDefaults): OrganizationSettings {
  return {
    companyName: "Juneko",
    workspaceName: "Juneko Solarsizer",
    logoPlaceholder: "Use workspace logo",
    logoDataUrl: "",
    defaultCurrency: defaults.currency,
    defaultRegion: defaults.state,
    users: 1,
    roles: "Administrator, Engineer, Reviewer, Viewer",
    defaultRole: "Engineer",
    approvalOwner: "Emeka"
  };
}

const complianceCategories: ComplianceCategory[] = ["NERC", "REA", "NEMSA", "SON / NIS", "DisCo / Grid", "Environmental / Community"];

const complianceItemOptions: Record<ComplianceCategory, string[]> = {
  NERC: ["Mini-grid Rules", "Interconnection Rules", "Tariff Approval / Registration", "Eligible Customer / Captive Power Review"],
  REA: ["Grant Programs", "Funding Assumptions", "Rural Electrification Fund Eligibility", "Community Data Requirements"],
  NEMSA: ["Electrical Installation Inspection", "Equipment Certification", "Testing and Commissioning Certificate"],
  "SON / NIS": ["Product Standards", "Import Compliance", "Cable Conformity", "Inverter Conformity", "Battery Conformity"],
  "DisCo / Grid": ["Connection Approval", "Export / Zero-export Review", "Protection Settings", "Metering Requirements"],
  "Environmental / Community": ["Land Access", "Community Agreement", "E&S Screening", "Safety Documentation"]
};

const complianceApplicabilityOptions = ["All projects", "Grid-tie", "Hybrid", "Off-grid", "Microgrid", "Mini-grid", "If interconnected", "If funded"];
const complianceStatusOptions = ["Not started", "Required", "In review", "Submitted", "Approved", "Not applicable"];
const complianceOwnerOptions = ["Engineering", "Commercial", "Regulatory", "Project owner", "Client", "Implementation team"];

const defaultComplianceLibrary: ComplianceLibrary = {
  NERC: [
    { id: "nerc-minigrid-rules", item: "Mini-grid Rules", applicability: "Mini-grid", status: "Required", owner: "Regulatory", notes: "Review permit, registration and interconnected mini-grid requirements" },
    { id: "nerc-interconnection-rules", item: "Interconnection Rules", applicability: "If interconnected", status: "Required", owner: "Engineering", notes: "Check grid connection, protection and operating requirements" },
    { id: "nerc-tariff-registration", item: "Tariff Approval / Registration", applicability: "Mini-grid", status: "In review", owner: "Commercial", notes: "Confirm tariff basis and approval path before report finalization" },
    { id: "nerc-captive-power", item: "Eligible Customer / Captive Power Review", applicability: "Hybrid", status: "Not started", owner: "Regulatory", notes: "Review for C&I or captive generation cases where applicable" }
  ],
  REA: [
    { id: "rea-grants", item: "Grant Programs", applicability: "If funded", status: "Not started", owner: "Commercial", notes: "Check available REA or donor grant programs for rural electrification projects" },
    { id: "rea-funding", item: "Funding Assumptions", applicability: "If funded", status: "Required", owner: "Commercial", notes: "Document grant, subsidy or blended-finance assumptions separately from sizing" },
    { id: "rea-ref", item: "Rural Electrification Fund Eligibility", applicability: "Mini-grid", status: "In review", owner: "Project owner", notes: "Screen community, location and service requirements for REF eligibility" },
    { id: "rea-community-data", item: "Community Data Requirements", applicability: "Microgrid", status: "Required", owner: "Client", notes: "Collect population, customer count, productive-use and anchor-load data" }
  ],
  NEMSA: [
    { id: "nemsa-inspection", item: "Electrical Installation Inspection", applicability: "All projects", status: "Required", owner: "Implementation team", notes: "Plan NEMSA inspection, testing and certification before energization" },
    { id: "nemsa-equipment", item: "Equipment Certification", applicability: "All projects", status: "Required", owner: "Engineering", notes: "Check regulated electrical equipment certification requirements" },
    { id: "nemsa-commissioning", item: "Testing and Commissioning Certificate", applicability: "All projects", status: "Not started", owner: "Implementation team", notes: "Track commissioning documentation and test records" }
  ],
  "SON / NIS": [
    { id: "son-product-standards", item: "Product Standards", applicability: "All projects", status: "Required", owner: "Engineering", notes: "Prefer equipment with SON/NIS alignment and recognized IEC standards" },
    { id: "son-import", item: "Import Compliance", applicability: "All projects", status: "In review", owner: "Commercial", notes: "Check import documentation for modules, inverters, batteries and switchgear" },
    { id: "son-cables", item: "Cable Conformity", applicability: "All projects", status: "Required", owner: "Engineering", notes: "Validate cable conformity and ratings before procurement" },
    { id: "son-inverters", item: "Inverter Conformity", applicability: "Grid-tie", status: "Required", owner: "Engineering", notes: "Confirm inverter safety and grid-support compliance basis" },
    { id: "son-batteries", item: "Battery Conformity", applicability: "Hybrid", status: "Required", owner: "Engineering", notes: "Confirm battery safety, enclosure and datasheet compliance basis" }
  ],
  "DisCo / Grid": [
    { id: "disco-connection", item: "Connection Approval", applicability: "If interconnected", status: "Required", owner: "Regulatory", notes: "Track DisCo connection approval where grid interaction exists" },
    { id: "disco-export", item: "Export / Zero-export Review", applicability: "Grid-tie", status: "Required", owner: "Engineering", notes: "Confirm export limits, anti-islanding and zero-export control requirements" },
    { id: "disco-protection", item: "Protection Settings", applicability: "If interconnected", status: "In review", owner: "Engineering", notes: "Review relay, inverter trip and protection coordination settings" },
    { id: "disco-metering", item: "Metering Requirements", applicability: "If interconnected", status: "Not started", owner: "Implementation team", notes: "Confirm metering, CT/PT and revenue meter requirements" }
  ],
  "Environmental / Community": [
    { id: "env-land", item: "Land Access", applicability: "Microgrid", status: "Required", owner: "Project owner", notes: "Confirm site ownership, access rights and community authorization" },
    { id: "env-community", item: "Community Agreement", applicability: "Mini-grid", status: "Required", owner: "Client", notes: "Track community engagement, service-level and tariff communication" },
    { id: "env-screening", item: "E&S Screening", applicability: "All projects", status: "In review", owner: "Project owner", notes: "Screen environmental and social risks for implementation readiness" },
    { id: "env-safety", item: "Safety Documentation", applicability: "All projects", status: "Required", owner: "Implementation team", notes: "Prepare HSE, emergency response and site safety documentation" }
  ]
};

export default function SettingsPage() {
  const [regionalDefaults, setRegionalDefaults] = useState(defaultRegionalDefaults);
  const [savedDefaults, setSavedDefaults] = useState(defaultRegionalDefaults);
  const [saveState, setSaveState] = useState("Current defaults");
  const [solarResource, setSolarResource] = useState(getDefaultSolarResource("Kano"));
  const [savedSolarResource, setSavedSolarResource] = useState(getDefaultSolarResource("Kano"));
  const [solarSaveState, setSolarSaveState] = useState("Library defaults");
  const [activeEquipmentCategory, setActiveEquipmentCategory] = useState<EquipmentCategory>("PV Modules");
  const [equipmentLibrary, setEquipmentLibrary] = useState<EquipmentLibrary>(defaultEquipmentLibrary);
  const [savedEquipmentLibrary, setSavedEquipmentLibrary] = useState<EquipmentLibrary>(defaultEquipmentLibrary);
  const [equipmentSaveState, setEquipmentSaveState] = useState("Library defaults");
  const [activeCostCategory, setActiveCostCategory] = useState<CostCategory>("PV Costs");
  const [costLibrary, setCostLibrary] = useState<CostLibrary>(defaultCostLibrary);
  const [savedCostLibrary, setSavedCostLibrary] = useState<CostLibrary>(defaultCostLibrary);
  const [costSaveState, setCostSaveState] = useState("Library defaults");
  const [activeTariffCategory, setActiveTariffCategory] = useState<TariffCategory>("Grid Tariffs");
  const [tariffLibrary, setTariffLibrary] = useState<TariffLibrary>(defaultTariffLibrary);
  const [savedTariffLibrary, setSavedTariffLibrary] = useState<TariffLibrary>(defaultTariffLibrary);
  const [tariffSaveState, setTariffSaveState] = useState("Library defaults");
  const [activeScenarioCategory, setActiveScenarioCategory] = useState<ScenarioCategory>("Grid-Tie");
  const [scenarioDefaultsLibrary, setScenarioDefaultsLibrary] = useState<ScenarioDefaultsLibrary>(defaultScenarioDefaultsLibrary);
  const [savedScenarioDefaultsLibrary, setSavedScenarioDefaultsLibrary] = useState<ScenarioDefaultsLibrary>(defaultScenarioDefaultsLibrary);
  const [scenarioSaveState, setScenarioSaveState] = useState("Library defaults");
  const [optimizationSettings, setOptimizationSettings] = useState(defaultOptimizationSettings);
  const [savedOptimizationSettings, setSavedOptimizationSettings] = useState(defaultOptimizationSettings);
  const [optimizationSaveState, setOptimizationSaveState] = useState("Current defaults");
  const [activeDesignStandardCategory, setActiveDesignStandardCategory] = useState<DesignStandardCategory>("Electrical Standards");
  const [designStandardsLibrary, setDesignStandardsLibrary] = useState<DesignStandardsLibrary>(defaultDesignStandardsLibrary);
  const [savedDesignStandardsLibrary, setSavedDesignStandardsLibrary] = useState<DesignStandardsLibrary>(defaultDesignStandardsLibrary);
  const [designStandardsSaveState, setDesignStandardsSaveState] = useState("Library defaults");
  const [financialAssumptions, setFinancialAssumptions] = useState<FinancialAssumptionRecord[]>(getDefaultFinancialAssumptions(defaultRegionalDefaults));
  const [savedFinancialAssumptions, setSavedFinancialAssumptions] = useState<FinancialAssumptionRecord[]>(getDefaultFinancialAssumptions(defaultRegionalDefaults));
  const [financialSaveState, setFinancialSaveState] = useState("Planning defaults");
  const [activeReportTemplate, setActiveReportTemplate] = useState<ReportTemplateCategory>("Technical Report");
  const [reportTemplates, setReportTemplates] = useState<Record<ReportTemplateCategory, ReportTemplateRecord>>(defaultReportTemplates);
  const [savedReportTemplates, setSavedReportTemplates] = useState<Record<ReportTemplateCategory, ReportTemplateRecord>>(defaultReportTemplates);
  const [reportCustomization, setReportCustomization] = useState<ReportTemplateCustomization>(defaultReportCustomization);
  const [savedReportCustomization, setSavedReportCustomization] = useState<ReportTemplateCustomization>(defaultReportCustomization);
  const [reportTemplateSaveState, setReportTemplateSaveState] = useState("Template defaults");
  const [reportPreviewState, setReportPreviewState] = useState("Preview not opened");
  const [organizationSettings, setOrganizationSettings] = useState<OrganizationSettings>(getDefaultOrganizationSettings(defaultRegionalDefaults));
  const [savedOrganizationSettings, setSavedOrganizationSettings] = useState<OrganizationSettings>(getDefaultOrganizationSettings(defaultRegionalDefaults));
  const [organizationSaveState, setOrganizationSaveState] = useState("Workspace defaults");
  const [activeComplianceCategory, setActiveComplianceCategory] = useState<ComplianceCategory>("NERC");
  const [complianceLibrary, setComplianceLibrary] = useState<ComplianceLibrary>(defaultComplianceLibrary);
  const [savedComplianceLibrary, setSavedComplianceLibrary] = useState<ComplianceLibrary>(defaultComplianceLibrary);
  const [complianceSaveState, setComplianceSaveState] = useState("Compliance defaults");
  const [activeSettingsModule, setActiveSettingsModule] = useState("regional");

  const hasUnsavedChanges = JSON.stringify(regionalDefaults) !== JSON.stringify(savedDefaults);
  const hasUnsavedSolarChanges = JSON.stringify(solarResource) !== JSON.stringify(savedSolarResource);
  const hasUnsavedEquipmentChanges = JSON.stringify(equipmentLibrary) !== JSON.stringify(savedEquipmentLibrary);
  const hasUnsavedCostChanges = JSON.stringify(costLibrary) !== JSON.stringify(savedCostLibrary);
  const hasUnsavedTariffChanges = JSON.stringify(tariffLibrary) !== JSON.stringify(savedTariffLibrary);
  const hasUnsavedScenarioChanges = JSON.stringify(scenarioDefaultsLibrary) !== JSON.stringify(savedScenarioDefaultsLibrary);
  const hasUnsavedOptimizationChanges = JSON.stringify(optimizationSettings) !== JSON.stringify(savedOptimizationSettings);
  const hasUnsavedDesignStandardsChanges = JSON.stringify(designStandardsLibrary) !== JSON.stringify(savedDesignStandardsLibrary);
  const hasUnsavedFinancialChanges = JSON.stringify(financialAssumptions) !== JSON.stringify(savedFinancialAssumptions);
  const hasUnsavedReportTemplateChanges = JSON.stringify(reportTemplates) !== JSON.stringify(savedReportTemplates) || JSON.stringify(reportCustomization) !== JSON.stringify(savedReportCustomization);
  const hasUnsavedOrganizationChanges = JSON.stringify(organizationSettings) !== JSON.stringify(savedOrganizationSettings);
  const hasUnsavedComplianceChanges = JSON.stringify(complianceLibrary) !== JSON.stringify(savedComplianceLibrary);

  function updateRegionalDefault(field: keyof typeof regionalDefaults, value: string) {
    setSaveState("Unsaved changes");
    setRegionalDefaults((current) => ({
      ...current,
      [field]: ["exchangeRate", "inflationRate", "interestRate"].includes(field) ? Number(value) : value
    }));
  }

  function saveRegionalDefaults() {
    setSavedDefaults(regionalDefaults);
    setSaveState("Defaults saved");
  }

  function resetRegionalDefaults() {
    setRegionalDefaults(defaultRegionalDefaults);
    setSavedDefaults(defaultRegionalDefaults);
    setSaveState("Defaults reset");
  }

  function selectSolarState(state: string) {
    setSolarResource(getDefaultSolarResource(state));
    setSolarSaveState("Loaded state profile");
  }

  function updateSolarResource(field: "peakSunHours" | "temperature" | "performanceRatio", value: string) {
    setSolarSaveState("Unsaved changes");
    setSolarResource((current) => ({
      ...current,
      [field]: Number(value)
    }));
  }

  function updateMonthlyIrradiation(index: number, value: string) {
    setSolarSaveState("Unsaved changes");
    setSolarResource((current) => ({
      ...current,
      monthlyIrradiation: current.monthlyIrradiation.map((monthValue, monthIndex) => (monthIndex === index ? Number(value) : monthValue))
    }));
  }

  function saveSolarResource() {
    setSavedSolarResource(solarResource);
    setSolarSaveState("Solar profile saved");
  }

  function resetSolarResource() {
    const defaults = getDefaultSolarResource(solarResource.state);
    setSolarResource(defaults);
    setSavedSolarResource(defaults);
    setSolarSaveState("Solar profile reset");
  }

  function updateEquipmentCell(category: EquipmentCategory, id: string, field: string, value: string) {
    setEquipmentSaveState("Unsaved changes");
    setEquipmentLibrary((current) => ({
      ...current,
      [category]: current[category].map((item) => (item.id === id ? { ...item, [field]: value } : item))
    }));
  }

  function addEquipmentRecord(category: EquipmentCategory) {
    const columns = equipmentColumns[category];
    const newRecord = columns.reduce<EquipmentRecord>(
      (record, column) => ({
        ...record,
        [column]: column === "manufacturer" ? "New manufacturer" : ""
      }),
      { id: `${category.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}` }
    );

    setEquipmentSaveState("Unsaved changes");
    setEquipmentLibrary((current) => ({
      ...current,
      [category]: [...current[category], newRecord]
    }));
  }

  function deleteEquipmentRecord(category: EquipmentCategory, id: string) {
    setEquipmentSaveState("Unsaved changes");
    setEquipmentLibrary((current) => ({
      ...current,
      [category]: current[category].filter((item) => item.id !== id)
    }));
  }

  function importEquipmentSamples() {
    setEquipmentSaveState("Imported sample records");
    setEquipmentLibrary(defaultEquipmentLibrary);
  }

  function saveEquipmentLibrary() {
    setSavedEquipmentLibrary(equipmentLibrary);
    setEquipmentSaveState("Equipment library saved");
  }

  function resetEquipmentLibrary() {
    setEquipmentLibrary(savedEquipmentLibrary);
    setEquipmentSaveState("Library reset");
  }

  function updateCostCell(category: CostCategory, id: string, field: keyof CostRecord, value: string) {
    setCostSaveState("Unsaved changes");
    setCostLibrary((current) => ({
      ...current,
      [category]: current[category].map((item) => (item.id === id ? { ...item, [field]: value } : item))
    }));
  }

  function addCostRecord(category: CostCategory) {
    const newRecord: CostRecord = {
      id: `${category.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
      item: "New cost item",
      unit: "unit",
      unitCost: "0",
      currency: regionalDefaults.currency,
      notes: ""
    };

    setCostSaveState("Unsaved changes");
    setCostLibrary((current) => ({
      ...current,
      [category]: [...current[category], newRecord]
    }));
  }

  function deleteCostRecord(category: CostCategory, id: string) {
    setCostSaveState("Unsaved changes");
    setCostLibrary((current) => ({
      ...current,
      [category]: current[category].filter((item) => item.id !== id)
    }));
  }

  function importCostSamples() {
    setCostSaveState("Imported sample records");
    setCostLibrary(defaultCostLibrary);
  }

  function saveCostLibrary() {
    setSavedCostLibrary(costLibrary);
    setCostSaveState("Cost library saved");
  }

  function resetCostLibrary() {
    setCostLibrary(savedCostLibrary);
    setCostSaveState("Library reset");
  }

  function updateTariffCell(category: TariffCategory, id: string, field: keyof TariffRecord, value: string) {
    setTariffSaveState("Unsaved changes");
    setTariffLibrary((current) => ({
      ...current,
      [category]: current[category].map((item) => (item.id === id ? { ...item, [field]: value } : item))
    }));
  }

  function addTariffRecord(category: TariffCategory) {
    const newRecord: TariffRecord = {
      id: `${category.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
      item: tariffItemOptions[category][0],
      unit: category === "Diesel Library" ? "L" : "kWh",
      value: "0",
      currency: regionalDefaults.currency,
      notes: ""
    };

    setTariffSaveState("Unsaved changes");
    setTariffLibrary((current) => ({
      ...current,
      [category]: [...current[category], newRecord]
    }));
  }

  function deleteTariffRecord(category: TariffCategory, id: string) {
    setTariffSaveState("Unsaved changes");
    setTariffLibrary((current) => ({
      ...current,
      [category]: current[category].filter((item) => item.id !== id)
    }));
  }

  function importTariffSamples() {
    setTariffSaveState("Imported sample records");
    setTariffLibrary(defaultTariffLibrary);
  }

  function saveTariffLibrary() {
    setSavedTariffLibrary(tariffLibrary);
    setTariffSaveState("Tariff library saved");
  }

  function resetTariffLibrary() {
    setTariffLibrary(savedTariffLibrary);
    setTariffSaveState("Library reset");
  }

  function updateScenarioDefaultCell(category: ScenarioCategory, id: string, field: keyof ScenarioDefaultRecord, value: string) {
    setScenarioSaveState("Unsaved changes");
    setScenarioDefaultsLibrary((current) => ({
      ...current,
      [category]: current[category].map((item) => (item.id === id ? { ...item, [field]: value } : item))
    }));
  }

  function addScenarioDefaultRecord(category: ScenarioCategory) {
    const newRecord: ScenarioDefaultRecord = {
      id: `${category.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
      assumption: scenarioAssumptionOptions[category][0],
      unit: "%",
      value: "0",
      inputType: "number",
      notes: ""
    };

    setScenarioSaveState("Unsaved changes");
    setScenarioDefaultsLibrary((current) => ({
      ...current,
      [category]: [...current[category], newRecord]
    }));
  }

  function deleteScenarioDefaultRecord(category: ScenarioCategory, id: string) {
    setScenarioSaveState("Unsaved changes");
    setScenarioDefaultsLibrary((current) => ({
      ...current,
      [category]: current[category].filter((item) => item.id !== id)
    }));
  }

  function importScenarioDefaults() {
    setScenarioSaveState("Imported sample records");
    setScenarioDefaultsLibrary(defaultScenarioDefaultsLibrary);
  }

  function saveScenarioDefaults() {
    setSavedScenarioDefaultsLibrary(scenarioDefaultsLibrary);
    setScenarioSaveState("Scenario defaults saved");
  }

  function resetScenarioDefaults() {
    setScenarioDefaultsLibrary(savedScenarioDefaultsLibrary);
    setScenarioSaveState("Library reset");
  }

  function updateOptimizationSetting(field: keyof typeof optimizationSettings, value: string) {
    setOptimizationSaveState("Unsaved changes");
    setOptimizationSettings((current) => ({
      ...current,
      [field]: field === "maximumGeneratorRuntime" ? Number(value) : value
    }));
  }

  function saveOptimizationSettings() {
    setSavedOptimizationSettings(optimizationSettings);
    setOptimizationSaveState("Optimization settings saved");
  }

  function resetOptimizationSettings() {
    setOptimizationSettings(savedOptimizationSettings);
    setOptimizationSaveState("Settings reset");
  }

  function updateDesignStandardCell(category: DesignStandardCategory, id: string, field: keyof DesignStandardRecord, value: string) {
    setDesignStandardsSaveState("Unsaved changes");
    setDesignStandardsLibrary((current) => ({
      ...current,
      [category]: current[category].map((item) => {
        if (item.id !== id) return item;

        const nextItem = { ...item, [field]: value };
        if (field === "item") {
          const range = designStandardRanges[value];
          return {
            ...nextItem,
            inputType: range ? "number" : nextItem.inputType,
            value: range && Number.isNaN(Number(nextItem.value)) ? String(range.min) : nextItem.value
          };
        }

        return nextItem;
      })
    }));
  }

  function addDesignStandardRecord(category: DesignStandardCategory) {
    const item = designStandardItemOptions[category][0];
    const range = designStandardRanges[item];
    const newRecord: DesignStandardRecord = {
      id: `${category.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
      item,
      basis: category === "Nigeria Compliance" ? "NEMSA" : "Project-specific",
      value: range ? String(range.min) : "Project-specific",
      unit: range ? "%" : "status",
      inputType: range ? "number" : "select",
      notes: ""
    };

    setDesignStandardsSaveState("Unsaved changes");
    setDesignStandardsLibrary((current) => ({
      ...current,
      [category]: [...current[category], newRecord]
    }));
  }

  function deleteDesignStandardRecord(category: DesignStandardCategory, id: string) {
    setDesignStandardsSaveState("Unsaved changes");
    setDesignStandardsLibrary((current) => ({
      ...current,
      [category]: current[category].filter((item) => item.id !== id)
    }));
  }

  function importDesignStandards() {
    setDesignStandardsSaveState("Imported Nigeria/IEC baseline");
    setDesignStandardsLibrary(defaultDesignStandardsLibrary);
  }

  function saveDesignStandards() {
    setSavedDesignStandardsLibrary(designStandardsLibrary);
    setDesignStandardsSaveState("Design standards saved");
  }

  function resetDesignStandards() {
    setDesignStandardsLibrary(savedDesignStandardsLibrary);
    setDesignStandardsSaveState("Library reset");
  }

  function updateFinancialAssumption(id: string, field: keyof Pick<FinancialAssumptionRecord, "value" | "source" | "notes">, value: string) {
    setFinancialSaveState("Unsaved changes");
    setFinancialAssumptions((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: field === "value" ? Number(value) : value,
              source: field === "value" && item.source === "Regional default" ? "User-defined" : item.source
            }
          : item
      )
    );
  }

  function saveFinancialAssumptions() {
    setSavedFinancialAssumptions(financialAssumptions);
    setFinancialSaveState("Financial assumptions saved");
  }

  function resetFinancialAssumptions() {
    setFinancialAssumptions(savedFinancialAssumptions);
    setFinancialSaveState("Assumptions reset");
  }

  function reloadFinancialFromRegionalDefaults() {
    const defaults = getDefaultFinancialAssumptions(regionalDefaults);
    setFinancialAssumptions(defaults);
    setFinancialSaveState("Reloaded from regional defaults");
  }

  function updateReportTemplate(field: keyof ReportTemplateRecord, value: string) {
    setReportTemplateSaveState("Unsaved changes");
    setReportTemplates((current) => ({
      ...current,
      [activeReportTemplate]: {
        ...current[activeReportTemplate],
        [field]: value
      }
    }));
  }

  function updateReportCustomization(field: keyof ReportTemplateCustomization, value: string) {
    setReportTemplateSaveState("Unsaved changes");
    setReportCustomization((current) => ({
      ...current,
      [field]: value
    }));
  }

  function saveReportTemplates() {
    setSavedReportTemplates(reportTemplates);
    setSavedReportCustomization(reportCustomization);
    setReportTemplateSaveState("Report templates saved");
  }

  function resetReportTemplates() {
    setReportTemplates(savedReportTemplates);
    setReportCustomization(savedReportCustomization);
    setReportTemplateSaveState("Templates reset");
    setReportPreviewState("Preview not opened");
  }

  function duplicateReportTemplate() {
    const source = reportTemplates[activeReportTemplate];
    setReportTemplateSaveState("Unsaved changes");
    setReportTemplates((current) => ({
      ...current,
      [activeReportTemplate]: {
        ...source,
        templateName: `${source.templateName} Copy`,
        status: "Draft",
        notes: `${source.notes} Duplicated for editing.`
      }
    }));
  }

  function previewReportTemplate() {
    setReportPreviewState(`${reportTemplates[activeReportTemplate].templateName} preview ready`);
  }

  function updateOrganizationSetting(field: keyof OrganizationSettings, value: string) {
    setOrganizationSaveState("Unsaved changes");
    setOrganizationSettings((current) => ({
      ...current,
      [field]: field === "users" ? Number(value) : value
    }));
  }

  function saveOrganizationSettings() {
    setSavedOrganizationSettings(organizationSettings);
    setOrganizationSaveState("Organization saved");
  }

  function resetOrganizationSettings() {
    setOrganizationSettings(savedOrganizationSettings);
    setOrganizationSaveState("Organization reset");
  }

  function syncOrganizationRegionalDefaults() {
    setOrganizationSaveState("Synced regional defaults");
    setOrganizationSettings((current) => ({
      ...current,
      defaultCurrency: regionalDefaults.currency,
      defaultRegion: regionalDefaults.state
    }));
  }

  function syncOrganizationToReports() {
    setOrganizationSaveState("Synced report branding");
    setReportTemplateSaveState("Unsaved changes");
    setReportCustomization((current) => ({
      ...current,
      companyName: organizationSettings.companyName,
      logoPlaceholder: organizationSettings.logoPlaceholder,
      logoDataUrl: organizationSettings.logoDataUrl,
      preparedBy: organizationSettings.approvalOwner
    }));
  }

  function uploadOrganizationLogo(file: File | undefined) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const logoDataUrl = typeof reader.result === "string" ? reader.result : "";
      setOrganizationSaveState("Unsaved changes");
      setOrganizationSettings((current) => ({
        ...current,
        logoPlaceholder: file.name,
        logoDataUrl
      }));
    };
    reader.readAsDataURL(file);
  }

  function removeOrganizationLogo() {
    setOrganizationSaveState("Unsaved changes");
    setOrganizationSettings((current) => ({
      ...current,
      logoPlaceholder: "Use workspace logo",
      logoDataUrl: ""
    }));
  }

  function updateComplianceCell(category: ComplianceCategory, id: string, field: keyof ComplianceRecord, value: string) {
    setComplianceSaveState("Unsaved changes");
    setComplianceLibrary((current) => ({
      ...current,
      [category]: current[category].map((item) => (item.id === id ? { ...item, [field]: value } : item))
    }));
  }

  function addComplianceRecord(category: ComplianceCategory) {
    const newRecord: ComplianceRecord = {
      id: `${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      item: complianceItemOptions[category][0],
      applicability: "All projects",
      status: "Required",
      owner: "Engineering",
      notes: ""
    };

    setComplianceSaveState("Unsaved changes");
    setComplianceLibrary((current) => ({
      ...current,
      [category]: [...current[category], newRecord]
    }));
  }

  function deleteComplianceRecord(category: ComplianceCategory, id: string) {
    setComplianceSaveState("Unsaved changes");
    setComplianceLibrary((current) => ({
      ...current,
      [category]: current[category].filter((item) => item.id !== id)
    }));
  }

  function importComplianceDefaults() {
    setComplianceLibrary(defaultComplianceLibrary);
    setComplianceSaveState("Imported Nigeria compliance baseline");
  }

  function saveComplianceLibrary() {
    setSavedComplianceLibrary(complianceLibrary);
    setComplianceSaveState("Compliance library saved");
  }

  function resetComplianceLibrary() {
    setComplianceLibrary(savedComplianceLibrary);
    setComplianceSaveState("Compliance library reset");
  }

  const settingsNavItems = [
    { id: "regional", label: "Regional", title: "Regional Defaults", status: saveState, dirty: hasUnsavedChanges },
    { id: "solar", label: "Solar DB", title: "Solar Resource Library", status: solarSaveState, dirty: hasUnsavedSolarChanges },
    { id: "equipment", label: "Equipment", title: "Equipment Library", status: equipmentSaveState, dirty: hasUnsavedEquipmentChanges },
    { id: "costs", label: "Costs", title: "Cost Library", status: costSaveState, dirty: hasUnsavedCostChanges },
    { id: "tariffs", label: "Tariffs", title: "Tariff Library", status: tariffSaveState, dirty: hasUnsavedTariffChanges },
    { id: "scenarios", label: "Scenarios", title: "Scenario Defaults", status: scenarioSaveState, dirty: hasUnsavedScenarioChanges },
    { id: "optimization", label: "Optimization", title: "Optimization Settings", status: optimizationSaveState, dirty: hasUnsavedOptimizationChanges },
    { id: "standards", label: "Standards", title: "Design Standards", status: designStandardsSaveState, dirty: hasUnsavedDesignStandardsChanges },
    { id: "financial", label: "Financial", title: "Financial Assumptions", status: financialSaveState, dirty: hasUnsavedFinancialChanges },
    { id: "reports", label: "Reports", title: "Report Templates", status: reportTemplateSaveState, dirty: hasUnsavedReportTemplateChanges },
    { id: "organization", label: "Organization", title: "Organization", status: organizationSaveState, dirty: hasUnsavedOrganizationChanges },
    { id: "compliance", label: "Compliance", title: "Compliance", status: complianceSaveState, dirty: hasUnsavedComplianceChanges }
  ];
  const activeSettingsNavItem = settingsNavItems.find((item) => item.id === activeSettingsModule) ?? settingsNavItems[0];

  return (
    <div className="grid gap-5">
      <section className="rounded-md border border-line bg-white p-5 shadow-sm">
        <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Administration</div>
        <h1 className="mt-2 text-[18px] font-medium leading-[1.2] text-ink">Settings</h1>
        <p className="mt-2 max-w-3xl text-[13px] leading-[1.6] text-muted">
          Configure platform defaults, libraries, design standards and reporting assumptions.
        </p>
      </section>

      <section className="rounded-md border border-line bg-white p-4 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="rounded-md border border-line bg-[#f8faf8] p-2 lg:sticky lg:top-4 lg:self-start">
            <div className="px-2 py-2 text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Navigation</div>
            <div className="grid gap-1">
              {settingsNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSettingsModule(item.id)}
                  className={`flex items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-[13px] font-medium transition ${
                    activeSettingsModule === item.id
                      ? "bg-[#0d6b45] text-white"
                      : "text-ink hover:bg-white hover:text-[#0d6b45]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.dirty ? <span className={`h-2 w-2 rounded-full ${activeSettingsModule === item.id ? "bg-white" : "bg-amber-500"}`} /> : null}
                </button>
              ))}
            </div>
          </aside>

          <div className="min-w-0 rounded-md border border-line bg-white">
            <div className="flex flex-col gap-1 border-b border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Settings & Modeling Libraries</div>
                <h2 className="mt-1 text-[13px] font-medium leading-[1.2] text-ink">{activeSettingsNavItem.title}</h2>
              </div>
              <div className={`text-[11px] font-medium ${activeSettingsNavItem.dirty ? "text-amber-700" : "text-muted"}`}>{activeSettingsNavItem.status}</div>
            </div>
            <div className="p-2 sm:p-4">
              <div className="grid">
          <details open={activeSettingsModule === "regional"} className={activeSettingsModule === "regional" ? "group" : "hidden"}>
            <summary className="hidden">
              <span className="flex items-center gap-3">
                <AccordionCaret />
                Regional Defaults
              </span>
              <span className={`text-[11px] font-normal ${hasUnsavedChanges ? "text-amber-700" : "text-muted"}`}>{saveState}</span>
            </summary>
            <div className="px-2 pb-5 sm:px-8">
              <div className="rounded-md border border-line bg-[#f8faf8] p-4">
                <div className="mb-4 flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Region Settings</div>
                    <h2 className="mt-1 text-[13px] font-medium leading-[1.2] text-ink">Nigeria-first platform assumptions</h2>
                    <p className="mt-1 text-[11px] leading-[1.6] text-muted">
                      These defaults feed new projects, scenario comparisons, reports and cost displays.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={resetRegionalDefaults} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Reset
                    </button>
                    <button onClick={saveRegionalDefaults} className="h-9 rounded-md bg-[#0d6b45] px-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095a39]">
                      Save Defaults
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 lg:grid-cols-3">
                  <SettingsSelect label="Country" value={regionalDefaults.country} onChange={(value) => updateRegionalDefault("country", value)} options={["Nigeria"]} />
                  <SettingsSelect label="State" value={regionalDefaults.state} onChange={(value) => updateRegionalDefault("state", value)} options={nigerianStates} />
                  <SettingsSelect label="Currency" value={regionalDefaults.currency} onChange={(value) => updateRegionalDefault("currency", value)} options={["NGN", "USD"]} />
                  <SettingsNumber label="Exchange Rate" value={regionalDefaults.exchangeRate} unit="NGN/USD" min={1} step={10} onChange={(value) => updateRegionalDefault("exchangeRate", value)} />
                  <SettingsNumber label="Inflation" value={regionalDefaults.inflationRate} unit="%" min={0} step={0.5} onChange={(value) => updateRegionalDefault("inflationRate", value)} />
                  <SettingsNumber label="Interest Rate" value={regionalDefaults.interestRate} unit="%" min={0} step={0.5} onChange={(value) => updateRegionalDefault("interestRate", value)} />
                </div>
              </div>
            </div>
          </details>

          <details open={activeSettingsModule === "solar"} className={activeSettingsModule === "solar" ? "group" : "hidden"}>
            <summary className="hidden">
              <span className="flex items-center gap-3">
                <AccordionCaret />
                Solar Resource Library
              </span>
              <span className={`text-[11px] font-normal ${hasUnsavedSolarChanges ? "text-amber-700" : "text-muted"}`}>{solarSaveState}</span>
            </summary>
            <div className="px-2 pb-5 sm:px-8">
              <div className="rounded-md border border-line bg-[#f8faf8] p-4">
                <div className="mb-4 flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Solar Database</div>
                    <h2 className="mt-1 text-[13px] font-medium leading-[1.2] text-ink">State-level solar assumptions</h2>
                    <p className="mt-1 text-[11px] leading-[1.6] text-muted">
                      Projects inherit peak sun hours, monthly irradiation, temperature and performance ratio from this library.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={resetSolarResource} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Reset
                    </button>
                    <button onClick={saveSolarResource} className="h-9 rounded-md bg-[#0d6b45] px-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095a39]">
                      Save Profile
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 lg:grid-cols-5">
                  <div className="lg:col-span-2">
                    <SettingsSelect label="State" value={solarResource.state} onChange={selectSolarState} options={nigerianStates} />
                  </div>
                  <ReadOnlySetting label="Solar Region" value={solarResource.region} />
                  <SettingsNumber label="Peak Sun Hours" value={solarResource.peakSunHours} unit="h/day" min={2.5} step={0.1} onChange={(value) => updateSolarResource("peakSunHours", value)} />
                  <SettingsNumber label="Temperature" value={solarResource.temperature} unit="C" min={10} step={0.5} onChange={(value) => updateSolarResource("temperature", value)} />
                  <SettingsNumber label="Performance Ratio" value={solarResource.performanceRatio} unit="PR" min={0.5} step={0.01} onChange={(value) => updateSolarResource("performanceRatio", value)} />
                </div>

                <div className="mt-4 rounded-md border border-line bg-white p-3">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Monthly Irradiation</div>
                      <div className="mt-1 text-[11px] leading-[1.6] text-muted">Average daily irradiation by month, used for monthly PV generation checks.</div>
                    </div>
                    <div className="font-mono text-[12px] font-medium tabular-nums text-ink">{solarResource.peakSunHours.toFixed(1)} h/day PSH</div>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
                    {solarResource.monthlyIrradiation.map((value, index) => (
                      <label key={solarMonths[index]} className="grid gap-1 rounded-md border border-line bg-[#f8faf8] p-2">
                        <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-muted">{solarMonths[index]}</span>
                        <input type="number" min={0} step={0.1} value={value} onChange={(event) => updateMonthlyIrradiation(index, event.target.value)} className="h-8 rounded border border-line bg-white px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none focus:border-[#0d6b45]" />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </details>

          <details open={activeSettingsModule === "equipment"} className={activeSettingsModule === "equipment" ? "group" : "hidden"}>
            <summary className="hidden">
              <span className="flex items-center gap-3">
                <AccordionCaret />
                Equipment Library
              </span>
              <span className={`text-[11px] font-normal ${hasUnsavedEquipmentChanges ? "text-amber-700" : "text-muted"}`}>{equipmentSaveState}</span>
            </summary>
            <div className="px-2 pb-5 sm:px-8">
              <div className="rounded-md border border-line bg-[#f8faf8] p-4">
                <div className="mb-4 flex flex-col gap-3 border-b border-line pb-4 xl:flex-row xl:items-end xl:justify-between">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Equipment Database</div>
                    <h2 className="mt-1 text-[13px] font-medium leading-[1.2] text-ink">Design component library</h2>
                    <p className="mt-1 text-[11px] leading-[1.6] text-muted">
                      Modules, inverters, batteries and generators available for sizing, BOM and report workflows.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => addEquipmentRecord(activeEquipmentCategory)} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Add
                    </button>
                    <button onClick={importEquipmentSamples} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Import
                    </button>
                    <button onClick={resetEquipmentLibrary} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Reset
                    </button>
                    <button onClick={saveEquipmentLibrary} className="h-9 rounded-md bg-[#0d6b45] px-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095a39]">
                      Save Library
                    </button>
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap gap-2">
                  {equipmentCategories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setActiveEquipmentCategory(category)}
                      className={`h-9 rounded-md border px-3 text-[13px] font-medium transition ${
                        activeEquipmentCategory === category
                          ? "border-[#0d6b45] bg-[#0d6b45] text-white"
                          : "border-line bg-white text-ink hover:border-[#0d6b45]"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="overflow-x-auto rounded-md border border-line bg-white">
                  <table className="min-w-[980px] w-full border-collapse text-left text-[13px]">
                    <thead className="bg-[#f8faf8] text-[10px] uppercase tracking-[0.08em] text-muted">
                      <tr>
                        {equipmentColumns[activeEquipmentCategory].map((column) => (
                          <th key={column} className="border-b border-line px-3 py-2 font-medium">
                            {formatEquipmentColumn(column)}
                          </th>
                        ))}
                        <th className="border-b border-line px-3 py-2 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {equipmentLibrary[activeEquipmentCategory].map((item) => (
                        <tr key={item.id} className="border-b border-line last:border-0">
                          {equipmentColumns[activeEquipmentCategory].map((column) => (
                            <td key={column} className="px-3 py-2 align-top">
                              <input
                                value={item[column] ?? ""}
                                onChange={(event) => updateEquipmentCell(activeEquipmentCategory, item.id, column, event.target.value)}
                                className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white"
                              />
                            </td>
                          ))}
                          <td className="px-3 py-2 align-top">
                            <button onClick={() => deleteEquipmentRecord(activeEquipmentCategory, item.id)} className="h-8 rounded-md border border-line bg-white px-3 text-[12px] font-medium text-ink transition hover:border-red-300 hover:text-red-700">
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </details>

          <details open={activeSettingsModule === "costs"} className={activeSettingsModule === "costs" ? "group" : "hidden"}>
            <summary className="hidden">
              <span className="flex items-center gap-3">
                <AccordionCaret />
                Cost Library
              </span>
              <span className={`text-[11px] font-normal ${hasUnsavedCostChanges ? "text-amber-700" : "text-muted"}`}>{costSaveState}</span>
            </summary>
            <div className="px-2 pb-5 sm:px-8">
              <div className="rounded-md border border-line bg-[#f8faf8] p-4">
                <div className="mb-4 flex flex-col gap-3 border-b border-line pb-4 xl:flex-row xl:items-end xl:justify-between">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Cost Database</div>
                    <h2 className="mt-1 text-[13px] font-medium leading-[1.2] text-ink">CAPEX cost assumptions</h2>
                    <p className="mt-1 text-[11px] leading-[1.6] text-muted">
                      Cost items used by BOM, scenario sizing, reports and early-stage microgrid CAPEX estimates.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => addCostRecord(activeCostCategory)} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Add
                    </button>
                    <button onClick={importCostSamples} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Import
                    </button>
                    <button onClick={resetCostLibrary} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Reset
                    </button>
                    <button onClick={saveCostLibrary} className="h-9 rounded-md bg-[#0d6b45] px-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095a39]">
                      Save Library
                    </button>
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap gap-2">
                  {costCategories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setActiveCostCategory(category)}
                      className={`h-9 rounded-md border px-3 text-[13px] font-medium transition ${
                        activeCostCategory === category
                          ? "border-[#0d6b45] bg-[#0d6b45] text-white"
                          : "border-line bg-white text-ink hover:border-[#0d6b45]"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="overflow-x-auto rounded-md border border-line bg-white">
                  <table className="min-w-[980px] w-full border-collapse text-left text-[13px]">
                    <thead className="bg-[#f8faf8] text-[10px] uppercase tracking-[0.08em] text-muted">
                      <tr>
                        <th className="border-b border-line px-3 py-2 font-medium">Cost Item</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Unit</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Unit Cost</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Currency</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Notes</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {costLibrary[activeCostCategory].map((item) => (
                        <tr key={item.id} className="border-b border-line last:border-0">
                          <td className="px-3 py-2 align-top">
                            <input value={item.item} onChange={(event) => updateCostCell(activeCostCategory, item.id, "item", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white" />
                          </td>
                          <td className="px-3 py-2 align-top">
                            <input value={item.unit} onChange={(event) => updateCostCell(activeCostCategory, item.id, "unit", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white" />
                          </td>
                          <td className="px-3 py-2 align-top">
                            <input value={item.unitCost} onChange={(event) => updateCostCell(activeCostCategory, item.id, "unitCost", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white" />
                          </td>
                          <td className="px-3 py-2 align-top">
                            <select value={item.currency} onChange={(event) => updateCostCell(activeCostCategory, item.id, "currency", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                              <option value="NGN">NGN</option>
                              <option value="USD">USD</option>
                            </select>
                          </td>
                          <td className="px-3 py-2 align-top">
                            <input value={item.notes} onChange={(event) => updateCostCell(activeCostCategory, item.id, "notes", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 text-[12px] font-medium text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white" />
                          </td>
                          <td className="px-3 py-2 align-top">
                            <button onClick={() => deleteCostRecord(activeCostCategory, item.id)} className="h-8 rounded-md border border-line bg-white px-3 text-[12px] font-medium text-ink transition hover:border-red-300 hover:text-red-700">
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </details>

          <details open={activeSettingsModule === "tariffs"} className={activeSettingsModule === "tariffs" ? "group" : "hidden"}>
            <summary className="hidden">
              <span className="flex items-center gap-3">
                <AccordionCaret />
                Tariff Library
              </span>
              <span className={`text-[11px] font-normal ${hasUnsavedTariffChanges ? "text-amber-700" : "text-muted"}`}>{tariffSaveState}</span>
            </summary>
            <div className="px-2 pb-5 sm:px-8">
              <div className="rounded-md border border-line bg-[#f8faf8] p-4">
                <div className="mb-4 flex flex-col gap-3 border-b border-line pb-4 xl:flex-row xl:items-end xl:justify-between">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Tariff Database</div>
                    <h2 className="mt-1 text-[13px] font-medium leading-[1.2] text-ink">Energy price assumptions</h2>
                    <p className="mt-1 text-[11px] leading-[1.6] text-muted">
                      Grid tariffs, mini-grid tariffs and diesel escalation assumptions used by savings, LCOE and dispatch economics.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => addTariffRecord(activeTariffCategory)} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Add
                    </button>
                    <button onClick={importTariffSamples} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Import
                    </button>
                    <button onClick={resetTariffLibrary} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Reset
                    </button>
                    <button onClick={saveTariffLibrary} className="h-9 rounded-md bg-[#0d6b45] px-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095a39]">
                      Save Library
                    </button>
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap gap-2">
                  {tariffCategories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setActiveTariffCategory(category)}
                      className={`h-9 rounded-md border px-3 text-[13px] font-medium transition ${
                        activeTariffCategory === category
                          ? "border-[#0d6b45] bg-[#0d6b45] text-white"
                          : "border-line bg-white text-ink hover:border-[#0d6b45]"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="overflow-x-auto rounded-md border border-line bg-white">
                  <table className="min-w-[980px] w-full border-collapse text-left text-[13px]">
                    <thead className="bg-[#f8faf8] text-[10px] uppercase tracking-[0.08em] text-muted">
                      <tr>
                        <th className="border-b border-line px-3 py-2 font-medium">Tariff Item</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Unit</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Value</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Currency</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Notes</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tariffLibrary[activeTariffCategory].map((item) => (
                        <tr key={item.id} className="border-b border-line last:border-0">
                          <td className="px-3 py-2 align-top">
                            <select value={item.item} onChange={(event) => updateTariffCell(activeTariffCategory, item.id, "item", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                              {tariffItemOptions[activeTariffCategory].map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2 align-top">
                            <select value={item.unit} onChange={(event) => updateTariffCell(activeTariffCategory, item.id, "unit", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                              {tariffUnitOptions.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2 align-top">
                            <div className="grid gap-1">
                              <input type="number" value={item.value} min={tariffValueRanges[activeTariffCategory].min} max={tariffValueRanges[activeTariffCategory].max} step={tariffValueRanges[activeTariffCategory].step} onChange={(event) => updateTariffCell(activeTariffCategory, item.id, "value", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white" />
                              <input type="range" value={Number(item.value) || 0} min={tariffValueRanges[activeTariffCategory].min} max={tariffValueRanges[activeTariffCategory].max} step={tariffValueRanges[activeTariffCategory].step} onChange={(event) => updateTariffCell(activeTariffCategory, item.id, "value", event.target.value)} className="h-2 w-full accent-[#0d6b45]" />
                            </div>
                          </td>
                          <td className="px-3 py-2 align-top">
                            <select value={item.currency} onChange={(event) => updateTariffCell(activeTariffCategory, item.id, "currency", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                              <option value="NGN">NGN</option>
                              <option value="USD">USD</option>
                            </select>
                          </td>
                          <td className="px-3 py-2 align-top">
                            <input value={item.notes} onChange={(event) => updateTariffCell(activeTariffCategory, item.id, "notes", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 text-[12px] font-medium text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white" />
                          </td>
                          <td className="px-3 py-2 align-top">
                            <button onClick={() => deleteTariffRecord(activeTariffCategory, item.id)} className="h-8 rounded-md border border-line bg-white px-3 text-[12px] font-medium text-ink transition hover:border-red-300 hover:text-red-700">
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </details>

          <details open={activeSettingsModule === "scenarios"} className={activeSettingsModule === "scenarios" ? "group" : "hidden"}>
            <summary className="hidden">
              <span className="flex items-center gap-3">
                <AccordionCaret />
                Default Scenario Assumptions
              </span>
              <span className={`text-[11px] font-normal ${hasUnsavedScenarioChanges ? "text-amber-700" : "text-muted"}`}>{scenarioSaveState}</span>
            </summary>
            <div className="px-2 pb-5 sm:px-8">
              <div className="rounded-md border border-line bg-[#f8faf8] p-4">
                <div className="mb-4 flex flex-col gap-3 border-b border-line pb-4 xl:flex-row xl:items-end xl:justify-between">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Scenario Defaults</div>
                    <h2 className="mt-1 text-[13px] font-medium leading-[1.2] text-ink">Default scenario assumptions</h2>
                    <p className="mt-1 text-[11px] leading-[1.6] text-muted">
                      Baseline engineering assumptions used when creating new Grid-Tie, Hybrid, Off-grid and Microgrid scenarios.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => addScenarioDefaultRecord(activeScenarioCategory)} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Add
                    </button>
                    <button onClick={importScenarioDefaults} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Import
                    </button>
                    <button onClick={resetScenarioDefaults} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Reset
                    </button>
                    <button onClick={saveScenarioDefaults} className="h-9 rounded-md bg-[#0d6b45] px-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095a39]">
                      Save Library
                    </button>
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap gap-2">
                  {scenarioCategories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setActiveScenarioCategory(category)}
                      className={`h-9 rounded-md border px-3 text-[13px] font-medium transition ${
                        activeScenarioCategory === category
                          ? "border-[#0d6b45] bg-[#0d6b45] text-white"
                          : "border-line bg-white text-ink hover:border-[#0d6b45]"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="overflow-x-auto rounded-md border border-line bg-white">
                  <table className="min-w-[980px] w-full border-collapse text-left text-[13px]">
                    <thead className="bg-[#f8faf8] text-[10px] uppercase tracking-[0.08em] text-muted">
                      <tr>
                        <th className="border-b border-line px-3 py-2 font-medium">Assumption</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Unit</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Value</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Notes</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scenarioDefaultsLibrary[activeScenarioCategory].map((item) => (
                        <tr key={item.id} className="border-b border-line last:border-0">
                          <td className="px-3 py-2 align-top">
                            <select value={item.assumption} onChange={(event) => updateScenarioDefaultCell(activeScenarioCategory, item.id, "assumption", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                              {scenarioAssumptionOptions[activeScenarioCategory].map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2 align-top">
                            <select value={item.unit} onChange={(event) => updateScenarioDefaultCell(activeScenarioCategory, item.id, "unit", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                              {scenarioUnitOptions.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2 align-top">
                            {item.inputType === "select" && item.options ? (
                              <select value={item.value} onChange={(event) => updateScenarioDefaultCell(activeScenarioCategory, item.id, "value", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                                {item.options.map((option) => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <div className="grid gap-1">
                                <input type="number" value={item.value} min={0} max={item.unit === "ratio" ? 2 : 100} step={item.unit === "ratio" ? 0.01 : 1} onChange={(event) => updateScenarioDefaultCell(activeScenarioCategory, item.id, "value", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white" />
                                <input type="range" value={Number(item.value) || 0} min={0} max={item.unit === "ratio" ? 2 : 100} step={item.unit === "ratio" ? 0.01 : 1} onChange={(event) => updateScenarioDefaultCell(activeScenarioCategory, item.id, "value", event.target.value)} className="h-2 w-full accent-[#0d6b45]" />
                              </div>
                            )}
                          </td>
                          <td className="px-3 py-2 align-top">
                            <input value={item.notes} onChange={(event) => updateScenarioDefaultCell(activeScenarioCategory, item.id, "notes", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 text-[12px] font-medium text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white" />
                          </td>
                          <td className="px-3 py-2 align-top">
                            <button onClick={() => deleteScenarioDefaultRecord(activeScenarioCategory, item.id)} className="h-8 rounded-md border border-line bg-white px-3 text-[12px] font-medium text-ink transition hover:border-red-300 hover:text-red-700">
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </details>

          <details open={activeSettingsModule === "optimization"} className={activeSettingsModule === "optimization" ? "group" : "hidden"}>
            <summary className="hidden">
              <span className="flex items-center gap-3">
                <AccordionCaret />
                Optimization Settings
              </span>
              <span className={`text-[11px] font-normal ${hasUnsavedOptimizationChanges ? "text-amber-700" : "text-muted"}`}>{optimizationSaveState}</span>
            </summary>
            <div className="px-2 pb-5 sm:px-8">
              <div className="rounded-md border border-line bg-[#f8faf8] p-4">
                <div className="mb-4 flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Optimization</div>
                    <h2 className="mt-1 text-[13px] font-medium leading-[1.2] text-ink">Sizing objective and operating constraints</h2>
                    <p className="mt-1 text-[11px] leading-[1.6] text-muted">
                      These defaults influence scenario sizing, dispatch decisions, comparison results and validation warnings.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={resetOptimizationSettings} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Reset
                    </button>
                    <button onClick={saveOptimizationSettings} className="h-9 rounded-md bg-[#0d6b45] px-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095a39]">
                      Save Settings
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 lg:grid-cols-2">
                  <SettingsSelect label="Objective Function" value={optimizationSettings.objectiveFunction} onChange={(value) => updateOptimizationSetting("objectiveFunction", value)} options={objectiveFunctionOptions} />
                  <SettingsSelect label="Reliability Target" value={optimizationSettings.reliabilityTarget} onChange={(value) => updateOptimizationSetting("reliabilityTarget", value)} options={reliabilityTargetOptions} />
                  <SettingsSelect label="Battery Reserve" value={optimizationSettings.batteryReserve} onChange={(value) => updateOptimizationSetting("batteryReserve", value)} options={batteryReserveOptions} />
                  <label className="grid gap-2 rounded-md border border-line bg-white p-3">
                    <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Maximum Generator Runtime</span>
                    <div className="grid gap-2">
                      <div className="flex items-center overflow-hidden rounded-md border border-line bg-[#f8faf8] focus-within:border-[#0d6b45] focus-within:bg-white">
                        <input type="number" min={0} max={3000} step={25} value={optimizationSettings.maximumGeneratorRuntime} onChange={(event) => updateOptimizationSetting("maximumGeneratorRuntime", event.target.value)} className="h-9 min-w-0 flex-1 bg-transparent px-3 font-mono text-[13px] font-medium tabular-nums text-ink outline-none" />
                        <span className="border-l border-line px-3 text-[11px] font-medium text-muted">hours/year</span>
                      </div>
                      <input type="range" min={0} max={3000} step={25} value={optimizationSettings.maximumGeneratorRuntime} onChange={(event) => updateOptimizationSetting("maximumGeneratorRuntime", event.target.value)} className="h-2 w-full accent-[#0d6b45]" />
                    </div>
                  </label>
                </div>
              </div>
            </div>
          </details>

          <details open={activeSettingsModule === "standards"} className={activeSettingsModule === "standards" ? "group" : "hidden"}>
            <summary className="hidden">
              <span className="flex items-center gap-3">
                <AccordionCaret />
                Design Standards
              </span>
              <span className={`text-[11px] font-normal ${hasUnsavedDesignStandardsChanges ? "text-amber-700" : "text-muted"}`}>{designStandardsSaveState}</span>
            </summary>
            <div className="px-2 pb-5 sm:px-8">
              <div className="rounded-md border border-line bg-[#f8faf8] p-4">
                <div className="mb-4 flex flex-col gap-3 border-b border-line pb-4 xl:flex-row xl:items-end xl:justify-between">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Design Standards</div>
                    <h2 className="mt-1 text-[13px] font-medium leading-[1.2] text-ink">Electrical design rules and Nigeria compliance basis</h2>
                    <p className="mt-1 text-[11px] leading-[1.6] text-muted">
                      Standards used for cable sizing, voltage drop, battery limits, NEMSA, SON/NIS, NERC and grid interconnection checks.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => addDesignStandardRecord(activeDesignStandardCategory)} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Add
                    </button>
                    <button onClick={importDesignStandards} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Import
                    </button>
                    <button onClick={resetDesignStandards} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Reset
                    </button>
                    <button onClick={saveDesignStandards} className="h-9 rounded-md bg-[#0d6b45] px-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095a39]">
                      Save Library
                    </button>
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap gap-2">
                  {designStandardCategories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setActiveDesignStandardCategory(category)}
                      className={`h-9 rounded-md border px-3 text-[13px] font-medium transition ${
                        activeDesignStandardCategory === category
                          ? "border-[#0d6b45] bg-[#0d6b45] text-white"
                          : "border-line bg-white text-ink hover:border-[#0d6b45]"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="overflow-x-auto rounded-md border border-line bg-white">
                  <table className="min-w-[1080px] w-full border-collapse text-left text-[13px]">
                    <thead className="bg-[#f8faf8] text-[10px] uppercase tracking-[0.08em] text-muted">
                      <tr>
                        <th className="border-b border-line px-3 py-2 font-medium">Standard / Rule</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Basis</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Value</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Unit</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Engineering Note</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {designStandardsLibrary[activeDesignStandardCategory].map((item) => {
                        const range = designStandardRanges[item.item];

                        return (
                          <tr key={item.id} className="border-b border-line last:border-0">
                            <td className="px-3 py-2 align-top">
                              <select value={item.item} onChange={(event) => updateDesignStandardCell(activeDesignStandardCategory, item.id, "item", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                                {designStandardItemOptions[activeDesignStandardCategory].map((option) => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-3 py-2 align-top">
                              <select value={item.basis} onChange={(event) => updateDesignStandardCell(activeDesignStandardCategory, item.id, "basis", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                                {designStandardBasisOptions.map((option) => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-3 py-2 align-top">
                              {item.inputType === "number" && range ? (
                                <div className="grid gap-1">
                                  <input type="number" value={item.value} min={range.min} max={range.max} step={range.step} onChange={(event) => updateDesignStandardCell(activeDesignStandardCategory, item.id, "value", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white" />
                                  <input type="range" value={Number(item.value) || range.min} min={range.min} max={range.max} step={range.step} onChange={(event) => updateDesignStandardCell(activeDesignStandardCategory, item.id, "value", event.target.value)} className="h-2 w-full accent-[#0d6b45]" />
                                </div>
                              ) : (
                                <select value={item.value} onChange={(event) => updateDesignStandardCell(activeDesignStandardCategory, item.id, "value", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                                  {(item.options ?? designStandardValueOptions).map((option) => (
                                    <option key={option} value={option}>
                                      {option}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </td>
                            <td className="px-3 py-2 align-top">
                              <select value={item.unit} onChange={(event) => updateDesignStandardCell(activeDesignStandardCategory, item.id, "unit", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                                {designStandardUnitOptions.map((option) => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-3 py-2 align-top">
                              <input value={item.notes} onChange={(event) => updateDesignStandardCell(activeDesignStandardCategory, item.id, "notes", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 text-[12px] font-medium text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white" />
                            </td>
                            <td className="px-3 py-2 align-top">
                              <button onClick={() => deleteDesignStandardRecord(activeDesignStandardCategory, item.id)} className="h-8 rounded-md border border-line bg-white px-3 text-[12px] font-medium text-ink transition hover:border-red-300 hover:text-red-700">
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </details>

          <details open={activeSettingsModule === "financial"} className={activeSettingsModule === "financial" ? "group" : "hidden"}>
            <summary className="hidden">
              <span className="flex items-center gap-3">
                <AccordionCaret />
                Financial Assumptions
              </span>
              <span className={`text-[11px] font-normal ${hasUnsavedFinancialChanges ? "text-amber-700" : "text-muted"}`}>{financialSaveState}</span>
            </summary>
            <div className="px-2 pb-5 sm:px-8">
              <div className="rounded-md border border-line bg-[#f8faf8] p-4">
                <div className="mb-4 flex flex-col gap-3 border-b border-line pb-4 xl:flex-row xl:items-end xl:justify-between">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Project Finance</div>
                    <h2 className="mt-1 text-[13px] font-medium leading-[1.2] text-ink">Planning assumptions for LCOE, payback and reports</h2>
                    <p className="mt-1 text-[11px] leading-[1.6] text-muted">
                      Lightweight financial defaults used to contextualize sizing results without turning the platform into a full finance model.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={reloadFinancialFromRegionalDefaults} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Reload Regional
                    </button>
                    <button onClick={resetFinancialAssumptions} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Reset
                    </button>
                    <button onClick={saveFinancialAssumptions} className="h-9 rounded-md bg-[#0d6b45] px-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095a39]">
                      Save Assumptions
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 lg:grid-cols-2">
                  {financialAssumptions.map((item) => (
                    <label key={item.id} className="grid gap-3 rounded-md border border-line bg-white p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">{item.assumption}</span>
                          <p className="mt-1 text-[11px] leading-[1.6] text-muted">{item.notes}</p>
                        </div>
                        <span className="shrink-0 rounded border border-line bg-[#f8faf8] px-2 py-1 text-[10px] font-medium uppercase tracking-[0.06em] text-muted">
                          {item.source}
                        </span>
                      </div>
                      <div className="grid gap-2">
                        <div className="flex items-center overflow-hidden rounded-md border border-line bg-[#f8faf8] focus-within:border-[#0d6b45] focus-within:bg-white">
                          <input type="number" min={item.min} max={item.max} step={item.step} value={item.value} onChange={(event) => updateFinancialAssumption(item.id, "value", event.target.value)} className="h-9 min-w-0 flex-1 bg-transparent px-3 font-mono text-[13px] font-medium tabular-nums text-ink outline-none" />
                          <span className="border-l border-line px-3 text-[11px] font-medium text-muted">{item.unit}</span>
                        </div>
                        <input type="range" min={item.min} max={item.max} step={item.step} value={item.value} onChange={(event) => updateFinancialAssumption(item.id, "value", event.target.value)} className="h-2 w-full accent-[#0d6b45]" />
                        <div className="flex items-center justify-between font-mono text-[10px] tabular-nums text-muted">
                          <span>{item.min}</span>
                          <span>{item.max}</span>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </details>

          <details open={activeSettingsModule === "reports"} className={activeSettingsModule === "reports" ? "group" : "hidden"}>
            <summary className="hidden">
              <span className="flex items-center gap-3">
                <AccordionCaret />
                Report Templates
              </span>
              <span className={`text-[11px] font-normal ${hasUnsavedReportTemplateChanges ? "text-amber-700" : "text-muted"}`}>{reportTemplateSaveState}</span>
            </summary>
            <div className="px-2 pb-5 sm:px-8">
              <div className="rounded-md border border-line bg-[#f8faf8] p-4">
                <div className="mb-4 flex flex-col gap-3 border-b border-line pb-4 xl:flex-row xl:items-end xl:justify-between">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Report Templates</div>
                    <h2 className="mt-1 text-[13px] font-medium leading-[1.2] text-ink">Report structure and export branding</h2>
                    <p className="mt-1 text-[11px] leading-[1.6] text-muted">
                      Template defaults for technical, executive, investor and microgrid feasibility reports.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={previewReportTemplate} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Preview
                    </button>
                    <button onClick={duplicateReportTemplate} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Duplicate
                    </button>
                    <button onClick={resetReportTemplates} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Reset
                    </button>
                    <button onClick={saveReportTemplates} className="h-9 rounded-md bg-[#0d6b45] px-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095a39]">
                      Save Templates
                    </button>
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap gap-2">
                  {reportTemplateCategories.map((category) => (
                    <button
                      key={category}
                      onClick={() => {
                        setActiveReportTemplate(category);
                        setReportPreviewState("Preview not opened");
                      }}
                      className={`h-9 rounded-md border px-3 text-[13px] font-medium transition ${
                        activeReportTemplate === category
                          ? "border-[#0d6b45] bg-[#0d6b45] text-white"
                          : "border-line bg-white text-ink hover:border-[#0d6b45]"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(360px,0.8fr)]">
                  <div className="rounded-md border border-line bg-white p-4">
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Active Template</div>
                        <div className="mt-1 text-[13px] font-medium text-ink">{reportTemplates[activeReportTemplate].templateName}</div>
                      </div>
                      <span className="rounded border border-line bg-[#f8faf8] px-2 py-1 text-[10px] font-medium uppercase tracking-[0.06em] text-muted">
                        {reportTemplates[activeReportTemplate].status}
                      </span>
                    </div>

                    <div className="grid gap-3 lg:grid-cols-2">
                      <label className="grid gap-2">
                        <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Template Name</span>
                        <input value={reportTemplates[activeReportTemplate].templateName} onChange={(event) => updateReportTemplate("templateName", event.target.value)} className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] font-medium text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white" />
                      </label>
                      <label className="grid gap-2">
                        <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Audience</span>
                        <select value={reportTemplates[activeReportTemplate].audience} onChange={(event) => updateReportTemplate("audience", event.target.value)} className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] font-medium text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white">
                          {reportAudienceOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="grid gap-2">
                        <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Export Format</span>
                        <select value={reportTemplates[activeReportTemplate].exportFormat} onChange={(event) => updateReportTemplate("exportFormat", event.target.value)} className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] font-medium text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white">
                          {reportFormatOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="grid gap-2">
                        <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Status</span>
                        <select value={reportTemplates[activeReportTemplate].status} onChange={(event) => updateReportTemplate("status", event.target.value)} className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] font-medium text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white">
                          {reportStatusOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="grid gap-2 lg:col-span-2">
                        <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Default Sections</span>
                        <textarea value={reportTemplates[activeReportTemplate].defaultSections} onChange={(event) => updateReportTemplate("defaultSections", event.target.value)} rows={3} className="resize-none rounded-md border border-line bg-[#f8faf8] px-3 py-2 text-[13px] leading-[1.6] text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white" />
                      </label>
                      <label className="grid gap-2 lg:col-span-2">
                        <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Notes</span>
                        <input value={reportTemplates[activeReportTemplate].notes} onChange={(event) => updateReportTemplate("notes", event.target.value)} className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] font-medium text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white" />
                      </label>
                    </div>
                  </div>

                  <div className="grid gap-4">
                    <div className="rounded-md border border-line bg-white p-4">
                      <div className="mb-3 text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Customization</div>
                      <div className="grid gap-3">
                        <label className="grid gap-2">
                          <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Company Name</span>
                          <input value={reportCustomization.companyName} onChange={(event) => updateReportCustomization("companyName", event.target.value)} className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] font-medium text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white" />
                        </label>
                        <label className="grid gap-2">
                          <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Logo</span>
                          <input value={reportCustomization.logoPlaceholder} onChange={(event) => updateReportCustomization("logoPlaceholder", event.target.value)} className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] font-medium text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white" />
                        </label>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="grid gap-2">
                            <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Primary Color</span>
                            <input type="color" value={reportCustomization.primaryColor} onChange={(event) => updateReportCustomization("primaryColor", event.target.value)} className="h-9 w-full rounded-md border border-line bg-[#f8faf8] p-1" />
                          </label>
                          <label className="grid gap-2">
                            <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Accent Color</span>
                            <input type="color" value={reportCustomization.accentColor} onChange={(event) => updateReportCustomization("accentColor", event.target.value)} className="h-9 w-full rounded-md border border-line bg-[#f8faf8] p-1" />
                          </label>
                        </div>
                        <label className="grid gap-2">
                          <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Prepared By</span>
                          <input value={reportCustomization.preparedBy} onChange={(event) => updateReportCustomization("preparedBy", event.target.value)} className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] font-medium text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white" />
                        </label>
                        <label className="grid gap-2">
                          <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Footer</span>
                          <textarea value={reportCustomization.footerText} onChange={(event) => updateReportCustomization("footerText", event.target.value)} rows={2} className="resize-none rounded-md border border-line bg-[#f8faf8] px-3 py-2 text-[13px] leading-[1.6] text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white" />
                        </label>
                      </div>
                    </div>

                    <div className="rounded-md border border-line bg-white p-4">
                      <div className="mb-2 text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Preview State</div>
                      <div className="font-mono text-[13px] font-medium tabular-nums text-ink">{reportPreviewState}</div>
                      <div className="mt-3 border-l-4 px-3 py-2 text-[11px] leading-[1.6] text-muted" style={{ borderColor: reportCustomization.primaryColor }}>
                        {reportCustomization.companyName} / {reportTemplates[activeReportTemplate].exportFormat}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </details>

          <details open={activeSettingsModule === "organization"} className={activeSettingsModule === "organization" ? "group" : "hidden"}>
            <summary className="hidden">
              <span className="flex items-center gap-3">
                <AccordionCaret />
                Organization
              </span>
              <span className={`text-[11px] font-normal ${hasUnsavedOrganizationChanges ? "text-amber-700" : "text-muted"}`}>{organizationSaveState}</span>
            </summary>
            <div className="px-2 pb-5 sm:px-8">
              <div className="rounded-md border border-line bg-[#f8faf8] p-4">
                <div className="mb-4 flex flex-col gap-3 border-b border-line pb-4 xl:flex-row xl:items-end xl:justify-between">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Organization</div>
                    <h2 className="mt-1 text-[13px] font-medium leading-[1.2] text-ink">Workspace identity and team defaults</h2>
                    <p className="mt-1 text-[11px] leading-[1.6] text-muted">
                      Company identity, regional workspace defaults and local role placeholders used across projects and reports.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={syncOrganizationRegionalDefaults} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Sync Regional
                    </button>
                    <button onClick={syncOrganizationToReports} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Sync Reports
                    </button>
                    <button onClick={resetOrganizationSettings} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Reset
                    </button>
                    <button onClick={saveOrganizationSettings} className="h-9 rounded-md bg-[#0d6b45] px-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095a39]">
                      Save Organization
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
                  <div className="grid gap-3 lg:grid-cols-2">
                    <label className="grid gap-2 rounded-md border border-line bg-white p-3">
                      <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Company Name</span>
                      <input value={organizationSettings.companyName} onChange={(event) => updateOrganizationSetting("companyName", event.target.value)} className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] font-medium text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white" />
                    </label>
                    <label className="grid gap-2 rounded-md border border-line bg-white p-3">
                      <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Workspace Name</span>
                      <input value={organizationSettings.workspaceName} onChange={(event) => updateOrganizationSetting("workspaceName", event.target.value)} className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] font-medium text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white" />
                    </label>
                    <div className="grid gap-3 rounded-md border border-line bg-white p-3">
                      <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Logo</span>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="flex h-16 w-28 items-center justify-center overflow-hidden rounded-md border border-line bg-[#f8faf8]">
                          {organizationSettings.logoDataUrl ? (
                            <img src={organizationSettings.logoDataUrl} alt={`${organizationSettings.companyName} logo`} className="max-h-full max-w-full object-contain" />
                          ) : (
                            <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">No logo</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-mono text-[12px] font-medium tabular-nums text-ink">{organizationSettings.logoPlaceholder}</div>
                          <div className="mt-1 text-[11px] leading-[1.6] text-muted">PNG, JPG, SVG or WebP. Stored locally for this workspace preview.</div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <label className="inline-flex h-8 cursor-pointer items-center rounded-md border border-line bg-white px-3 text-[12px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                              Upload Logo
                              <input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" onChange={(event) => uploadOrganizationLogo(event.target.files?.[0])} className="sr-only" />
                            </label>
                            <button onClick={removeOrganizationLogo} className="h-8 rounded-md border border-line bg-white px-3 text-[12px] font-medium text-ink shadow-sm transition hover:border-red-300 hover:text-red-700">
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <SettingsSelect label="Default Currency" value={organizationSettings.defaultCurrency} onChange={(value) => updateOrganizationSetting("defaultCurrency", value)} options={["NGN", "USD"]} />
                    <SettingsSelect label="Default Region" value={organizationSettings.defaultRegion} onChange={(value) => updateOrganizationSetting("defaultRegion", value)} options={nigerianStates} />
                    <label className="grid gap-2 rounded-md border border-line bg-white p-3">
                      <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Users</span>
                      <div className="grid gap-2">
                        <div className="flex items-center overflow-hidden rounded-md border border-line bg-[#f8faf8] focus-within:border-[#0d6b45] focus-within:bg-white">
                          <input type="number" min={1} max={100} step={1} value={organizationSettings.users} onChange={(event) => updateOrganizationSetting("users", event.target.value)} className="h-9 min-w-0 flex-1 bg-transparent px-3 font-mono text-[13px] font-medium tabular-nums text-ink outline-none" />
                          <span className="border-l border-line px-3 text-[11px] font-medium text-muted">people</span>
                        </div>
                        <input type="range" min={1} max={100} step={1} value={organizationSettings.users} onChange={(event) => updateOrganizationSetting("users", event.target.value)} className="h-2 w-full accent-[#0d6b45]" />
                      </div>
                    </label>
                    <div className="grid gap-2 rounded-md border border-line bg-white p-3 lg:col-span-2">
                      <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Access Roles</span>
                      <div className="flex flex-wrap gap-2">
                        {organizationSettings.roles.split(",").map((role) => (
                          <span key={role.trim()} className="rounded border border-line bg-[#f8faf8] px-2 py-1 text-[12px] font-medium text-ink">
                            {role.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                    <SettingsSelect label="Default Role" value={organizationSettings.defaultRole} onChange={(value) => updateOrganizationSetting("defaultRole", value)} options={["Administrator", "Engineer", "Reviewer", "Viewer"]} />
                    <label className="grid gap-2 rounded-md border border-line bg-white p-3">
                      <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Approval Owner</span>
                      <input value={organizationSettings.approvalOwner} onChange={(event) => updateOrganizationSetting("approvalOwner", event.target.value)} className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] font-medium text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white" />
                    </label>
                  </div>

                  <div className="rounded-md border border-line bg-white p-4">
                    <div className="mb-3 text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Workspace Preview</div>
                    <div className="mb-4 flex h-16 w-32 items-center justify-center overflow-hidden rounded-md border border-line bg-[#f8faf8]">
                      {organizationSettings.logoDataUrl ? (
                        <img src={organizationSettings.logoDataUrl} alt={`${organizationSettings.companyName} logo preview`} className="max-h-full max-w-full object-contain" />
                      ) : (
                        <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Logo</span>
                      )}
                    </div>
                    <div className="text-[18px] font-medium leading-[1.2] text-ink">{organizationSettings.companyName}</div>
                    <div className="mt-1 text-[11px] uppercase tracking-[0.08em] text-muted">{organizationSettings.workspaceName}</div>
                    <div className="mt-5 grid gap-2">
                      <div className="flex items-center justify-between border-b border-line py-2 text-[13px]">
                        <span className="text-muted">Region</span>
                        <span className="font-mono font-medium tabular-nums text-ink">{organizationSettings.defaultRegion}</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-line py-2 text-[13px]">
                        <span className="text-muted">Currency</span>
                        <span className="font-mono font-medium tabular-nums text-ink">{organizationSettings.defaultCurrency}</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-line py-2 text-[13px]">
                        <span className="text-muted">Users</span>
                        <span className="font-mono font-medium tabular-nums text-ink">{organizationSettings.users}</span>
                      </div>
                      <div className="flex items-center justify-between py-2 text-[13px]">
                        <span className="text-muted">Approval</span>
                        <span className="font-mono font-medium tabular-nums text-ink">{organizationSettings.approvalOwner}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </details>

          <details open={activeSettingsModule === "compliance"} className={activeSettingsModule === "compliance" ? "group" : "hidden"}>
            <summary className="hidden">
              <span className="flex items-center gap-3">
                <AccordionCaret />
                Compliance
              </span>
              <span className={`text-[11px] font-normal ${hasUnsavedComplianceChanges ? "text-amber-700" : "text-muted"}`}>{complianceSaveState}</span>
            </summary>
            <div className="px-2 pb-5 sm:px-8">
              <div className="rounded-md border border-line bg-[#f8faf8] p-4">
                <div className="mb-4 flex flex-col gap-3 border-b border-line pb-4 xl:flex-row xl:items-end xl:justify-between">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Compliance</div>
                    <h2 className="mt-1 text-[13px] font-medium leading-[1.2] text-ink">Nigerian regulatory and project-readiness checks</h2>
                    <p className="mt-1 text-[11px] leading-[1.6] text-muted">
                      Tracks NERC, REA, NEMSA, SON/NIS, grid interconnection and community requirements for validation warnings and reports.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => addComplianceRecord(activeComplianceCategory)} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Add
                    </button>
                    <button onClick={importComplianceDefaults} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Import
                    </button>
                    <button onClick={resetComplianceLibrary} className="h-9 rounded-md border border-line bg-white px-3 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45]">
                      Reset
                    </button>
                    <button onClick={saveComplianceLibrary} className="h-9 rounded-md bg-[#0d6b45] px-3 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095a39]">
                      Save Compliance
                    </button>
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap gap-2">
                  {complianceCategories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setActiveComplianceCategory(category)}
                      className={`h-9 rounded-md border px-3 text-[13px] font-medium transition ${
                        activeComplianceCategory === category
                          ? "border-[#0d6b45] bg-[#0d6b45] text-white"
                          : "border-line bg-white text-ink hover:border-[#0d6b45]"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="overflow-x-auto rounded-md border border-line bg-white">
                  <table className="min-w-[1080px] w-full border-collapse text-left text-[13px]">
                    <thead className="bg-[#f8faf8] text-[10px] uppercase tracking-[0.08em] text-muted">
                      <tr>
                        <th className="border-b border-line px-3 py-2 font-medium">Compliance Item</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Applicability</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Status</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Owner</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Notes</th>
                        <th className="border-b border-line px-3 py-2 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {complianceLibrary[activeComplianceCategory].map((item) => (
                        <tr key={item.id} className="border-b border-line last:border-0">
                          <td className="px-3 py-2 align-top">
                            <select value={item.item} onChange={(event) => updateComplianceCell(activeComplianceCategory, item.id, "item", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                              {complianceItemOptions[activeComplianceCategory].map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2 align-top">
                            <select value={item.applicability} onChange={(event) => updateComplianceCell(activeComplianceCategory, item.id, "applicability", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                              {complianceApplicabilityOptions.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2 align-top">
                            <select value={item.status} onChange={(event) => updateComplianceCell(activeComplianceCategory, item.id, "status", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                              {complianceStatusOptions.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2 align-top">
                            <select value={item.owner} onChange={(event) => updateComplianceCell(activeComplianceCategory, item.id, "owner", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 font-mono text-[12px] font-medium tabular-nums text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white">
                              {complianceOwnerOptions.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2 align-top">
                            <input value={item.notes} onChange={(event) => updateComplianceCell(activeComplianceCategory, item.id, "notes", event.target.value)} className="h-8 w-full rounded border border-transparent bg-transparent px-2 text-[12px] font-medium text-ink outline-none transition hover:border-line hover:bg-[#f8faf8] focus:border-[#0d6b45] focus:bg-white" />
                          </td>
                          <td className="px-3 py-2 align-top">
                            <button onClick={() => deleteComplianceRecord(activeComplianceCategory, item.id)} className="h-8 rounded-md border border-line bg-white px-3 text-[12px] font-medium text-ink transition hover:border-red-300 hover:text-red-700">
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </details>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SettingsSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-2 rounded-md border border-line bg-white p-3">
      <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] font-medium text-ink outline-none transition focus:border-[#0d6b45] focus:bg-white">
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function AccordionCaret() {
  return <span aria-hidden="true" className="h-0 w-0 border-y-[4px] border-l-[6px] border-y-transparent border-l-muted transition group-open:rotate-90" />;
}

function formatEquipmentColumn(column: string) {
  const labels: Record<string, string> = {
    dod: "DoD",
    kva: "kVA",
    ratedPower: "Rated Power",
    cycleLife: "Cycle Life",
    fuelConsumption: "Fuel Consumption"
  };

  return labels[column] ?? column.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}

function ReadOnlySetting({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-2 rounded-md border border-line bg-white p-3">
      <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">{label}</span>
      <div className="flex h-9 items-center rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] font-medium text-ink">
        {value}
      </div>
    </div>
  );
}

function SettingsNumber({ label, value, unit, min, step, onChange }: { label: string; value: number; unit: string; min: number; step: number; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-2 rounded-md border border-line bg-white p-3">
      <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">{label}</span>
      <div className="flex items-center overflow-hidden rounded-md border border-line bg-[#f8faf8] focus-within:border-[#0d6b45] focus-within:bg-white">
        <input type="number" value={value} min={min} step={step} onChange={(event) => onChange(event.target.value)} className="h-9 min-w-0 flex-1 bg-transparent px-3 font-mono text-[13px] font-medium tabular-nums text-ink outline-none" />
        <span className="border-l border-line px-3 text-[11px] font-medium text-muted">{unit}</span>
      </div>
    </label>
  );
}
