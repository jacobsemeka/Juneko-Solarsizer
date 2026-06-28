export type ComponentCategory =
  | "pv-module"
  | "battery"
  | "inverter"
  | "generator"
  | "mounting"
  | "bos"
  | "distribution";

export type SolarComponent = {
  id: string;
  category: ComponentCategory;
  manufacturer: string;
  model: string;
  description: string;
  unit: string;
  unitCost: number;
  warrantyYears?: number;
  specs: {
    watts?: number;
    capacityKwh?: number;
    usableKwh?: number;
    inverterKw?: number;
    generatorKva?: number;
    voltage?: string;
    chemistry?: string;
    efficiency?: number;
  };
};

export const pvModules: SolarComponent[] = [
  {
    id: "pv-ja-550",
    category: "pv-module",
    manufacturer: "JA Solar",
    model: "JAM72S30 550W",
    description: "Mono PERC utility module",
    unit: "module",
    unitCost: 158000,
    warrantyYears: 12,
    specs: { watts: 550, efficiency: 21.3 }
  },
  {
    id: "pv-jinko-585",
    category: "pv-module",
    manufacturer: "Jinko Solar",
    model: "Tiger Neo 585W",
    description: "N-type TOPCon high-power module",
    unit: "module",
    unitCost: 176000,
    warrantyYears: 12,
    specs: { watts: 585, efficiency: 22.6 }
  },
  {
    id: "pv-trina-610",
    category: "pv-module",
    manufacturer: "Trina Solar",
    model: "Vertex N 610W",
    description: "N-type bifacial-ready module",
    unit: "module",
    unitCost: 190000,
    warrantyYears: 12,
    specs: { watts: 610, efficiency: 22.5 }
  },
  {
    id: "pv-longi-620",
    category: "pv-module",
    manufacturer: "LONGi",
    model: "Hi-MO X6 620W",
    description: "HPBC high-efficiency commercial module",
    unit: "module",
    unitCost: 188000,
    warrantyYears: 12,
    specs: { watts: 620, efficiency: 22.8 }
  },
  {
    id: "pv-canadian-600",
    category: "pv-module",
    manufacturer: "Canadian Solar",
    model: "TOPHiKu6 600W",
    description: "N-type TOPCon high-power module",
    unit: "module",
    unitCost: 182000,
    warrantyYears: 12,
    specs: { watts: 600, efficiency: 22.2 }
  },
  {
    id: "pv-risen-585",
    category: "pv-module",
    manufacturer: "Risen Energy",
    model: "Titan S 585W",
    description: "Mono bifacial-ready commercial module",
    unit: "module",
    unitCost: 170000,
    warrantyYears: 12,
    specs: { watts: 585, efficiency: 21.9 }
  }
];

export const batteries: SolarComponent[] = [
  {
    id: "bat-pylon-14",
    category: "battery",
    manufacturer: "Pylontech",
    model: "Powercube 14.4 kWh",
    description: "LFP modular rack battery",
    unit: "rack",
    unitCost: 5200000,
    warrantyYears: 10,
    specs: { capacityKwh: 14.4, usableKwh: 12.2, chemistry: "LFP", voltage: "HV" }
  },
  {
    id: "bat-felicity-15",
    category: "battery",
    manufacturer: "Felicity Solar",
    model: "LPBA 15 kWh",
    description: "LFP cabinet battery",
    unit: "cabinet",
    unitCost: 4650000,
    warrantyYears: 8,
    specs: { capacityKwh: 15, usableKwh: 12, chemistry: "LFP", voltage: "51.2 V" }
  },
  {
    id: "bat-byd-64",
    category: "battery",
    manufacturer: "BYD",
    model: "Battery-Box Commercial 64 kWh",
    description: "Commercial LFP battery cabinet",
    unit: "cabinet",
    unitCost: 23000000,
    warrantyYears: 10,
    specs: { capacityKwh: 64, usableKwh: 57.6, chemistry: "LFP", voltage: "HV" }
  },
  {
    id: "bat-huawei-193",
    category: "battery",
    manufacturer: "Huawei",
    model: "LUNA2000-193 kWh",
    description: "Commercial LFP cabinet battery",
    unit: "cabinet",
    unitCost: 68500000,
    warrantyYears: 10,
    specs: { capacityKwh: 193, usableKwh: 173.7, chemistry: "LFP", voltage: "HV" }
  },
  {
    id: "bat-catl-372",
    category: "battery",
    manufacturer: "CATL",
    model: "EnerOne 372 kWh",
    description: "Liquid-cooled LFP outdoor battery cabinet",
    unit: "cabinet",
    unitCost: 128000000,
    warrantyYears: 10,
    specs: { capacityKwh: 372, usableKwh: 334.8, chemistry: "LFP", voltage: "HV" }
  },
  {
    id: "bat-dyness-10",
    category: "battery",
    manufacturer: "Dyness",
    model: "Tower T10 10.7 kWh",
    description: "Modular LFP battery stack",
    unit: "stack",
    unitCost: 3900000,
    warrantyYears: 10,
    specs: { capacityKwh: 10.7, usableKwh: 9.6, chemistry: "LFP", voltage: "HV" }
  }
];

export const inverters: SolarComponent[] = [
  {
    id: "inv-sma-75",
    category: "inverter",
    manufacturer: "SMA",
    model: "Sunny Tripower CORE2 110 kW",
    description: "Commercial string inverter",
    unit: "unit",
    unitCost: 21500000,
    warrantyYears: 5,
    specs: { inverterKw: 110, efficiency: 98.6 }
  },
  {
    id: "inv-sungrow-125",
    category: "inverter",
    manufacturer: "Sungrow",
    model: "SG125CX-P2",
    description: "125 kW commercial string inverter",
    unit: "unit",
    unitCost: 24500000,
    warrantyYears: 5,
    specs: { inverterKw: 125, efficiency: 98.7 }
  },
  {
    id: "inv-deye-50",
    category: "inverter",
    manufacturer: "Deye",
    model: "SUN-50K-SG01HP3",
    description: "50 kW hybrid inverter",
    unit: "unit",
    unitCost: 12600000,
    warrantyYears: 5,
    specs: { inverterKw: 50, efficiency: 97.6 }
  },
  {
    id: "inv-huawei-100",
    category: "inverter",
    manufacturer: "Huawei",
    model: "SUN2000-100KTL-M2",
    description: "100 kW commercial string inverter",
    unit: "unit",
    unitCost: 20500000,
    warrantyYears: 5,
    specs: { inverterKw: 100, efficiency: 98.6 }
  },
  {
    id: "inv-huawei-115",
    category: "inverter",
    manufacturer: "Huawei",
    model: "SUN2000-115KTL-M2",
    description: "115 kW commercial string inverter",
    unit: "unit",
    unitCost: 22400000,
    warrantyYears: 5,
    specs: { inverterKw: 115, efficiency: 98.6 }
  },
  {
    id: "inv-solis-110",
    category: "inverter",
    manufacturer: "Solis",
    model: "S5-GC110K",
    description: "110 kW C&I string inverter",
    unit: "unit",
    unitCost: 19800000,
    warrantyYears: 5,
    specs: { inverterKw: 110, efficiency: 98.5 }
  },
  {
    id: "inv-goodwe-100",
    category: "inverter",
    manufacturer: "GoodWe",
    model: "HT 100 kW",
    description: "100 kW commercial string inverter",
    unit: "unit",
    unitCost: 19200000,
    warrantyYears: 5,
    specs: { inverterKw: 100, efficiency: 98.4 }
  },
  {
    id: "inv-sungrow-50",
    category: "inverter",
    manufacturer: "Sungrow",
    model: "SG50CX-P2",
    description: "50 kW commercial string inverter",
    unit: "unit",
    unitCost: 11200000,
    warrantyYears: 5,
    specs: { inverterKw: 50, efficiency: 98.5 }
  }
];

export const generators: SolarComponent[] = [
  {
    id: "gen-perkins-80",
    category: "generator",
    manufacturer: "Perkins",
    model: "80 kVA diesel genset",
    description: "Prime-rated diesel generator",
    unit: "unit",
    unitCost: 11800000,
    warrantyYears: 2,
    specs: { generatorKva: 80 }
  },
  {
    id: "gen-cummins-100",
    category: "generator",
    manufacturer: "Cummins",
    model: "100 kVA diesel genset",
    description: "Prime-rated diesel generator",
    unit: "unit",
    unitCost: 15400000,
    warrantyYears: 2,
    specs: { generatorKva: 100 }
  },
  {
    id: "gen-caterpillar-150",
    category: "generator",
    manufacturer: "Caterpillar",
    model: "150 kVA diesel genset",
    description: "Heavy-duty diesel generator",
    unit: "unit",
    unitCost: 27600000,
    warrantyYears: 2,
    specs: { generatorKva: 150 }
  },
  {
    id: "gen-fg-wilson-60",
    category: "generator",
    manufacturer: "FG Wilson",
    model: "60 kVA diesel genset",
    description: "Prime-rated diesel generator",
    unit: "unit",
    unitCost: 9600000,
    warrantyYears: 2,
    specs: { generatorKva: 60 }
  },
  {
    id: "gen-mikano-100",
    category: "generator",
    manufacturer: "Mikano",
    model: "100 kVA diesel genset",
    description: "Nigeria-market diesel generator package",
    unit: "unit",
    unitCost: 13200000,
    warrantyYears: 2,
    specs: { generatorKva: 100 }
  },
  {
    id: "gen-cummins-200",
    category: "generator",
    manufacturer: "Cummins",
    model: "200 kVA diesel genset",
    description: "Prime-rated diesel generator",
    unit: "unit",
    unitCost: 34200000,
    warrantyYears: 2,
    specs: { generatorKva: 200 }
  }
];

export const balanceOfSystem: SolarComponent[] = [
  {
    id: "mount-ground-standard",
    category: "mounting",
    manufacturer: "Juneko Basis",
    model: "Ground-mount structure",
    description: "Galvanized ground mounting allowance",
    unit: "module position",
    unitCost: 42000,
    specs: {}
  },
  {
    id: "mount-roof-rail",
    category: "mounting",
    manufacturer: "Schletter",
    model: "Roof rail and clamp system",
    description: "Aluminium rail, mid/end clamps and roof interface allowance",
    unit: "module position",
    unitCost: 56000,
    warrantyYears: 10,
    specs: {}
  },
  {
    id: "mount-ballasted-flat",
    category: "mounting",
    manufacturer: "K2 Systems",
    model: "Flat roof ballasted system",
    description: "Ballasted flat-roof mounting set with wind-loading allowance",
    unit: "module position",
    unitCost: 68000,
    warrantyYears: 10,
    specs: {}
  },
  {
    id: "mount-carport",
    category: "mounting",
    manufacturer: "Juneko Basis",
    model: "Solar carport steel structure",
    description: "Steel carport mounting allowance with foundations and rainwater edge detailing",
    unit: "module position",
    unitCost: 118000,
    warrantyYears: 10,
    specs: {}
  },
  {
    id: "bos-combiner-50kw",
    category: "bos",
    manufacturer: "Juneko Basis",
    model: "DC combiner 50 kWp block",
    description: "String combiner, DC isolators and surge protection",
    unit: "set",
    unitCost: 1850000,
    specs: {}
  },
  {
    id: "bos-combiner-100kw",
    category: "bos",
    manufacturer: "BENY",
    model: "DC combiner 100 kWp block",
    description: "Fused string combiner with DC SPD and isolator package",
    unit: "set",
    unitCost: 3150000,
    warrantyYears: 2,
    specs: {}
  },
  {
    id: "bos-combiner-150kw",
    category: "bos",
    manufacturer: "Weidmuller",
    model: "DC combiner 150 kWp block",
    description: "Premium string combiner with fuses, monitoring, DC isolator and SPD",
    unit: "set",
    unitCost: 4650000,
    warrantyYears: 2,
    specs: {}
  },
  {
    id: "bos-dc-cable-kit",
    category: "bos",
    manufacturer: "Nexans",
    model: "PV1-F DC cable kit",
    description: "PV DC cable, MC4-compatible connectors and string labelling allowance",
    unit: "lot",
    unitCost: 4200000,
    specs: {}
  },
  {
    id: "bos-dc-cable-premium",
    category: "bos",
    manufacturer: "Prysmian",
    model: "PV1-F DC cable premium kit",
    description: "PV DC cable, connectors, route markers and UV-rated containment allowance",
    unit: "lot",
    unitCost: 5350000,
    specs: {}
  },
  {
    id: "bos-ac-protection",
    category: "bos",
    manufacturer: "Juneko Basis",
    model: "AC protection panel",
    description: "AC breakers, surge protection, metering and changeover allowance",
    unit: "set",
    unitCost: 7200000,
    specs: {}
  },
  {
    id: "bos-ac-panel-premium",
    category: "bos",
    manufacturer: "Schneider Electric",
    model: "AC protection and metering panel",
    description: "AC breaker panel, energy meter, SPDs and export-control interface",
    unit: "set",
    unitCost: 9800000,
    warrantyYears: 2,
    specs: {}
  },
  {
    id: "bos-ac-panel-abb",
    category: "bos",
    manufacturer: "ABB",
    model: "AC protection and export-control panel",
    description: "AC breakers, SPDs, meter section, anti-islanding and export-control interface",
    unit: "set",
    unitCost: 10600000,
    warrantyYears: 2,
    specs: {}
  },
  {
    id: "bos-earthing-lps",
    category: "bos",
    manufacturer: "Juneko Basis",
    model: "Earthing and lightning protection kit",
    description: "Earth rods, bonding conductors, clamps, SPD coordination and test points",
    unit: "lot",
    unitCost: 3600000,
    specs: {}
  },
  {
    id: "bos-earthing-premium",
    category: "bos",
    manufacturer: "DEHN",
    model: "Earthing and lightning protection package",
    description: "LPS, earth grid bonding, surge coordination and test-point package",
    unit: "lot",
    unitCost: 5200000,
    warrantyYears: 2,
    specs: {}
  },
  {
    id: "bos-monitoring-metering",
    category: "bos",
    manufacturer: "Huawei",
    model: "SmartLogger and metering kit",
    description: "Plant logger, smart meter, CTs and remote monitoring allowance",
    unit: "set",
    unitCost: 2850000,
    warrantyYears: 2,
    specs: {}
  },
  {
    id: "bos-monitoring-sma",
    category: "bos",
    manufacturer: "SMA",
    model: "Data Manager and metering kit",
    description: "Plant controller, power meter, CTs and monitoring portal allowance",
    unit: "set",
    unitCost: 3450000,
    warrantyYears: 2,
    specs: {}
  },
  {
    id: "dist-transformer-200",
    category: "distribution",
    manufacturer: "Juneko Basis",
    model: "200 kVA transformer allowance",
    description: "Transformer, kiosk and LV interface allowance",
    unit: "set",
    unitCost: 18500000,
    specs: {}
  },
  {
    id: "dist-transformer-315",
    category: "distribution",
    manufacturer: "ABB",
    model: "315 kVA transformer allowance",
    description: "Transformer, kiosk, LV panel and protection allowance",
    unit: "set",
    unitCost: 26500000,
    specs: {}
  }
];

export const componentDatabase = {
  pvModules,
  batteries,
  inverters,
  generators,
  balanceOfSystem
};
