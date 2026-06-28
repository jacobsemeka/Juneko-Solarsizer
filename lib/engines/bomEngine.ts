import { balanceOfSystem, batteries, generators, inverters, pvModules, type SolarComponent } from "@/lib/components/componentDatabase";
import type { ProjectModel, SizingResult, Warning } from "@/lib/types";

export type BomSelections = {
  pvModuleId: string;
  batteryId: string;
  inverterId: string;
  generatorId: string;
};

export type BomLineItem = {
  id: string;
  section:
    | "PV Generator & Mechanical"
    | "DC Electrical & Roof DC Safety"
    | "AC Electrical, Power Conversion & Grid Interface"
    | "Monitoring & Controls"
    | "Engineering, Planning & Project Services"
    | "Commissioning, Testing & Compliance"
    | "Operations & Maintenance"
    | "BESS Module"
    | "Generator Module"
    | "Distribution Network"
    | "EV Charging Module";
  componentId?: string;
  item: string;
  description: string;
  unit: string;
  quantity: number;
  unitCost: number;
  installedCapacity?: string;
  basis: string;
};

export type BomScenario = "grid-tie" | "hybrid" | "off-grid" | "microgrid";

export type BomTotals = {
  equipmentSubtotal: number;
  marginAmount: number;
  contingencyAmount: number;
  total: number;
};

export type BomResult = {
  lines: BomLineItem[];
  warnings: Warning[];
  totals: BomTotals;
};

export const defaultBomSelections: BomSelections = {
  pvModuleId: pvModules[1].id,
  batteryId: batteries[2].id,
  inverterId: inverters[1].id,
  generatorId: generators[0].id
};

export function createGridTieBom(project: ProjectModel, sizing: SizingResult, selections: BomSelections = defaultBomSelections): BomResult {
  const base = createBaseBom(project, sizing, selections, {
    scenario: "grid-tie",
    includeBattery: false,
    includeGenerator: false,
    includeDistribution: false,
    acProtectionBasis: "AC protection, grid interconnection metering and export-control allowance"
  });
  return withTotals(base.lines, base.warnings, 0.1, 0.04);
}

export function createHybridBom(project: ProjectModel, sizing: SizingResult, selections: BomSelections = defaultBomSelections): BomResult {
  const base = createBaseBom(project, sizing, selections, {
    scenario: "hybrid",
    includeBattery: true,
    includeGenerator: sizing.generatorKva > 0,
    includeDistribution: false,
    acProtectionBasis: "Hybrid AC protection, grid interface, changeover and metering allowance"
  });
  return withTotals(base.lines, base.warnings, 0.1, 0.04);
}

export function createOffGridBom(project: ProjectModel, sizing: SizingResult, selections: BomSelections = defaultBomSelections): BomResult {
  const base = createBaseBom(project, sizing, selections, {
    scenario: "off-grid",
    includeBattery: true,
    includeGenerator: sizing.generatorKva > 0,
    includeDistribution: false,
    acProtectionBasis: "Off-grid AC distribution board, protection, earthing and controls allowance"
  });
  return withTotals(base.lines, base.warnings, 0.12, 0.06);
}

export function createMicrogridBom(
  project: ProjectModel,
  sizing: SizingResult,
  selections: BomSelections = defaultBomSelections,
  marginPercent = 0.12,
  contingencyPercent = 0.05
): BomResult {
  const base = createBaseBom(project, sizing, selections, {
    scenario: "microgrid",
    includeBattery: true,
    includeGenerator: sizing.generatorKva > 0,
    includeDistribution: true,
    acProtectionBasis: "AC protection, controls, metering and changeover allowance"
  });

  return withTotals(base.lines, base.warnings, marginPercent, contingencyPercent);
}

function createBaseBom(
  project: ProjectModel,
  sizing: SizingResult,
  selections: BomSelections,
  options: {
    scenario: BomScenario;
    includeBattery: boolean;
    includeGenerator: boolean;
    includeDistribution: boolean;
    acProtectionBasis: string;
  }
) {
  const pv = findComponent(pvModules, selections.pvModuleId);
  const battery = findComponent(batteries, selections.batteryId);
  const inverter = findComponent(inverters, selections.inverterId);
  const generator = findComponent(generators, selections.generatorId);
  const mounting = balanceOfSystem.find((item) => item.id === "mount-ground-standard")!;
  const combiner = balanceOfSystem.find((item) => item.id === "bos-combiner-50kw")!;
  const acProtection = balanceOfSystem.find((item) => item.id === "bos-ac-protection")!;
  const dcCableKit = balanceOfSystem.find((item) => item.id === "bos-dc-cable-kit")!;
  const earthing = balanceOfSystem.find((item) => item.id === "bos-earthing-lps")!;
  const monitoring = balanceOfSystem.find((item) => item.id === "bos-monitoring-metering")!;
  const transformer = balanceOfSystem.find((item) => item.id === "dist-transformer-200")!;

  const moduleQuantity = Math.ceil((sizing.pvKwp * 1000) / (pv.specs.watts ?? 1));
  const batteryQuantity = Math.ceil(sizing.batteryNominalKwh / (battery.specs.capacityKwh ?? 1));
  const inverterQuantity = Math.ceil(sizing.inverterKw / (inverter.specs.inverterKw ?? 1));
  const generatorQuantity = Math.ceil(sizing.generatorKva / (generator.specs.generatorKva ?? 1));
  const combinerQuantity = Math.max(1, Math.ceil(sizing.pvKwp / 50));
  const installedPvKwp = (moduleQuantity * (pv.specs.watts ?? 0)) / 1000;
  const installedBatteryKwh = batteryQuantity * (battery.specs.capacityKwh ?? 0);
  const installedInverterKw = inverterQuantity * (inverter.specs.inverterKw ?? 0);
  const installedGeneratorKva = generatorQuantity * (generator.specs.generatorKva ?? 0);
  const meteredCustomerCount = project.loads.reduce((sum, load) => sum + load.quantity, 0);

  const pvBlockCount = Math.max(1, Math.ceil(sizing.pvKwp / 50));
  const acCableLots = Math.max(1, Math.ceil(sizing.inverterKw / 120));
  const projectScale = Math.max(1, Math.ceil(sizing.pvKwp / 250));

  const lines: BomLineItem[] = [
    componentLine("pv-modules", "PV Generator & Mechanical", pv, moduleQuantity, `${round(installedPvKwp)} kWp`, `${sizing.pvKwp} kWp calculated ${options.scenario} PV array`),
    componentLine("pv-mounting", "PV Generator & Mechanical", mounting, moduleQuantity, undefined, "One mounting position per PV module"),
    manualLine("inverter-mounting", "PV Generator & Mechanical", "Inverter mounting / brackets", "Inverter stands, wall brackets, fasteners and anti-corrosion allowance", "lot", inverterQuantity, 180000, undefined, "One mounting allowance per inverter or PCS unit"),
    manualLine("cable-duct-channel", "PV Generator & Mechanical", "Cable duct / channel", "DC and AC containment route allowance", "lot", pvBlockCount, 320000, undefined, "Cable containment block per 50 kWp of PV"),
    manualLine("hot-dip-cable-tray", "PV Generator & Mechanical", "Hot-dip galvanized cable tray with cover", "Outdoor cable tray, bends, covers and support brackets", "lot", Math.max(1, Math.ceil(sizing.pvKwp / 100)), 780000, undefined, "Galvanized tray allowance by PV array scale"),
    manualLine("crane-roof-hoist", "PV Generator & Mechanical", "Crane / roof hoist", "Material lifting and site handling allowance", "job", 1, options.scenario === "grid-tie" ? 650000 : 450000, undefined, "Mechanical access and lifting allowance"),
    manualLine("mechanical-accessories", "PV Generator & Mechanical", "Mechanical accessories", "Core drilling, riser route, labels, seals and miscellaneous fixings", "lot", projectScale, 950000, undefined, "Mechanical accessory allowance by project scale"),

    componentLine("dc-cabling", "DC Electrical & Roof DC Safety", dcCableKit, 1, undefined, "PV DC cable 1x6 mm2, connectors and string labelling allowance"),
    componentLine("dc-combiners", "DC Electrical & Roof DC Safety", combiner, combinerQuantity, undefined, "DC combiner / generator junction box with protection and firefighter-switch allowance"),
    manualLine("earthing-cable-16mm", "DC Electrical & Roof DC Safety", "Earthing cable 1x16 mm2", "PV bonding conductor and earth-continuity route allowance", "lot", pvBlockCount, 420000, undefined, "Earthing cable allowance per PV block"),
    componentLine("earthing-lightning", "DC Electrical & Roof DC Safety", earthing, 1, undefined, "Lightning protection, earthing and equipotential bonding planning"),

    componentLine("inverters", "AC Electrical, Power Conversion & Grid Interface", inverter, inverterQuantity, `${round(installedInverterKw)} kW AC`, `${sizing.inverterKw} kW calculated inverter/PCS capacity`),
    manualLine("inverter-ac-cable", "AC Electrical, Power Conversion & Grid Interface", "Inverter AC cable 4x95 mm2", "AC cable from inverter output to AC distribution or switchboard", "lot", acCableLots, 1550000, undefined, "AC cable allowance by inverter capacity"),
    componentLine("ac-protection", "AC Electrical, Power Conversion & Grid Interface", acProtection, 1, undefined, options.acProtectionBasis),
    manualLine("main-lv-switchboard-cable", "AC Electrical, Power Conversion & Grid Interface", "Main LV switchboard cable / NSHV cable", "LV feeder cable and termination allowance", "lot", projectScale, 1850000, undefined, "Main LV interconnection allowance"),
    manualLine("fiber-optic-data-cable", "AC Electrical, Power Conversion & Grid Interface", "Fiber optic data cable", "Communication cable, termination and data route allowance", "lot", 1, 750000, undefined, "Monitoring and plant-control communication route"),
    manualLine("plant-controller", "AC Electrical, Power Conversion & Grid Interface", "Plant controller / EZA control", "Export control, power control and plant communication interface", "set", 1, 4200000, undefined, "Plant controller for grid and hybrid operating modes"),
    manualLine("protection-cabinet", "AC Electrical, Power Conversion & Grid Interface", "Protection cabinet / interconnection protection cabinet", "Protection relay, metering, isolator and interface cabinet", "set", 1, 5400000, undefined, "Grid-interface protection allowance"),

    componentLine("monitoring-metering", "Monitoring & Controls", monitoring, 1, undefined, "Data logger, monitoring gateway, CTs, meters and remote visibility allowance"),

    manualLine("structural-proof", "Engineering, Planning & Project Services", "Structural proof / structural verification", "Structural review for roof, ground mount or civil interface", "service", 1, 1800000, undefined, "Required before final installation approval"),
    manualLine("installation-planning", "Engineering, Planning & Project Services", "PV installation and workshop planning", "Construction drawings, installation method and sequencing", "service", 1, 2200000, undefined, "Workshop planning and implementation documentation"),
    manualLine("pv-documentation", "Engineering, Planning & Project Services", "PV system documentation", "As-built drawings, datasheets, manuals and handover pack", "service", 1, 950000, undefined, "Documentation required for owner and operations team"),
    manualLine("project-manager", "Engineering, Planning & Project Services", "Project manager", "Project coordination, procurement follow-up and delivery management", "month", projectScale, 1500000, undefined, "Project-management allowance by project scale"),
    manualLine("installation-labor", "Engineering, Planning & Project Services", "Installer / electrical contractor / installation labor", "Mechanical and electrical installation labor allowance", "lot", projectScale, 4500000, undefined, "Installation labor allowance by project scale"),
    manualLine("utility-coordination", "Engineering, Planning & Project Services", "Coordination with utility / grid operator", "Grid-operator submissions, approvals and interface meetings", "service", options.scenario === "off-grid" ? 0 : 1, 850000, undefined, "Utility coordination when grid interface exists"),
    manualLine("site-setup", "Engineering, Planning & Project Services", "Site setup / temporary construction facilities", "Mobilization, temporary power, safety setup and storage", "lot", 1, 1300000, undefined, "Temporary construction facilities allowance"),

    manualLine("electrical-commissioning", "Commissioning, Testing & Compliance", "Electrical commissioning of the PV system", "Commissioning tests, settings, inspection and startup support", "service", 1, 1450000, undefined, "Commissioning required before handover"),
    manualLine("vde-test-protocol", "Commissioning, Testing & Compliance", "Test protocol VDE 0126-23", "PV commissioning test protocol and documentation allowance", "service", 1, 650000, undefined, "Test protocol placeholder for standards-based commissioning"),
    manualLine("tuv-plant-certificate", "Commissioning, Testing & Compliance", "TUV plant certificate Type B", "Independent plant certificate placeholder for regulated projects", "service", options.scenario === "grid-tie" || options.scenario === "hybrid" ? 1 : 0, 2500000, undefined, "Certificate required only where applicable"),
    manualLine("protection-testing", "Commissioning, Testing & Compliance", "Protection testing", "Relay, breaker, anti-islanding and interface protection tests", "service", 1, 900000, undefined, "Protection testing before energization"),
    manualLine("expert-acceptance-pv", "Commissioning, Testing & Compliance", "Independent expert acceptance of PV system", "Third-party acceptance review", "service", 1, 1250000, undefined, "Independent acceptance allowance"),
    manualLine("expert-acceptance-fire", "Commissioning, Testing & Compliance", "Independent expert acceptance of fire alarm system", "Fire and emergency-safety acceptance allowance", "service", options.includeBattery ? 1 : 0, 950000, undefined, "Battery or site fire-safety acceptance where applicable"),
    manualLine("user-handover-training", "Commissioning, Testing & Compliance", "User handover / user training", "Operator training and final handover session", "service", 1, 550000, undefined, "Owner and operator handover"),

    manualLine("pv-annual-maintenance", "Operations & Maintenance", "PV maintenance / annual O&M", "Annual inspection, cleaning, reporting and preventive maintenance allowance", "year", 1, Math.max(650000, sizing.pvKwp * 6500), undefined, "First-year O&M allowance")
  ];

  if (options.includeBattery) {
    lines.push(
      componentLine("battery-racks", "BESS Module", battery, batteryQuantity, `${round(installedBatteryKwh)} kWh nominal`, `${sizing.batteryNominalKwh} kWh calculated nominal BESS`),
      manualLine("battery-pcs", "BESS Module", "PCS / battery inverter", "Battery inverter or PCS allowance where separate from PV inverter", "set", Math.max(1, Math.ceil(sizing.inverterKw / 125)), 15500000, undefined, "PCS capacity should be validated against charge/discharge power"),
      manualLine("bms-ems-controller", "BESS Module", "BMS / EMS controller", "Battery management, energy management and supervisory control allowance", "set", 1, 4800000, undefined, "BESS control and dispatch integration"),
      manualLine("battery-switchgear-protection", "BESS Module", "Battery switchgear and protection", "DC/AC battery protection, breakers and isolation allowance", "set", 1, 6200000, undefined, "Battery protection and isolation allowance"),
      manualLine("battery-fire-hvac", "BESS Module", "Fire safety / suppression / HVAC", "Container ventilation, fire safety and thermal management allowance", "lot", 1, 8500000, undefined, "Required for commercial BESS safety and operating life"),
      manualLine("bess-cabling-installation", "BESS Module", "BESS cabling and installation", "Battery DC/AC cables, lugs, installation and labelling", "lot", Math.max(1, Math.ceil(sizing.batteryNominalKwh / 500)), 4200000, undefined, "BESS cabling allowance by storage size"),
      manualLine("bess-commissioning-testing", "BESS Module", "BESS commissioning and testing", "BMS setup, charge/discharge test and safety verification", "service", 1, 1800000, undefined, "Battery commissioning before operation")
    );
  }
  if (options.includeGenerator) {
    lines.push(
      componentLine("generator", "Generator Module", generator, generatorQuantity, `${round(installedGeneratorKva)} kVA`, `${sizing.generatorKva} kVA calculated diesel backup`),
      manualLine("generator-fuel-tank", "Generator Module", "Fuel tank and day tank", "Diesel storage, bunding and fuel-line allowance", "set", generatorQuantity, 1450000, undefined, "Fuel storage allowance per genset"),
      manualLine("generator-cabling-installation", "Generator Module", "Generator cabling and installation", "Generator AC cabling, termination and installation allowance", "lot", generatorQuantity, 1750000, undefined, "Generator electrical and mechanical installation"),
      manualLine("generator-commissioning", "Generator Module", "Generator commissioning", "Generator startup, load test and controls integration", "service", generatorQuantity, 650000, undefined, "Backup generator commissioning and test")
    );
  }
  if (options.includeDistribution) {
    lines.push(
      componentLine("distribution-transformers", "Distribution Network", transformer, Math.max(1, Math.ceil(sizing.inverterKw / 200)), "Transformer schedule", "Transformer count should be validated by network load flow"),
      manualLine("distribution-poles", "Distribution Network", "Distribution poles", "Concrete or steel poles, stays and pole-top accessories", "pole", Math.max(20, Math.ceil(project.financial.distributionNetworkCost / 1200000)), 280000, undefined, "Pole count placeholder from distribution budget"),
      manualLine("distribution-conductors", "Distribution Network", "LV/MV conductors", "AAC/AAAC/ACSR/ABC conductor allowance", "km", Math.max(1, round(project.financial.distributionNetworkCost / 35000000)), 12500000, undefined, "Conductor length should be validated by route survey"),
      manualLine("distribution-meters", "Distribution Network", "Customer meters", "Single-phase and three-phase customer meters", "meter", Math.max(50, Math.ceil(meteredCustomerCount * 0.85)), 55000, undefined, "Meter quantity based on connected customers"),
      manualLine("distribution-network", "Distribution Network", "Distribution network civil and installation allowance", "Trenching, foundations, transformer plinths and network installation", "lot", 1, Math.max(0, project.financial.distributionNetworkCost), "Network allowance", "Distribution network cost should be validated by route survey and transformer schedule")
    );
  }

  const warnings = componentWarnings(sizing, {
    installedPvKwp,
    installedBatteryKwh: options.includeBattery ? installedBatteryKwh : sizing.batteryNominalKwh,
    installedInverterKw,
    installedGeneratorKva: options.includeGenerator ? installedGeneratorKva : sizing.generatorKva
  });
  return { lines: lines.filter((line) => line.quantity > 0), warnings };
}

function withTotals(lines: BomLineItem[], warnings: Warning[], marginPercent: number, contingencyPercent: number): BomResult {
  const equipmentSubtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitCost, 0);
  const marginAmount = equipmentSubtotal * marginPercent;
  const contingencyAmount = equipmentSubtotal * contingencyPercent;
  return {
    lines,
    warnings,
    totals: {
      equipmentSubtotal,
      marginAmount,
      contingencyAmount,
      total: equipmentSubtotal + marginAmount + contingencyAmount
    }
  };
}

function componentLine(id: string, section: BomLineItem["section"], component: SolarComponent, quantity: number, installedCapacity: string | undefined, basis: string): BomLineItem {
  return {
    id,
    section,
    componentId: component.id,
    item: `${component.manufacturer} ${component.model}`,
    description: component.description,
    unit: component.unit,
    quantity,
    unitCost: component.unitCost,
    installedCapacity,
    basis
  };
}

function manualLine(
  id: string,
  section: BomLineItem["section"],
  item: string,
  description: string,
  unit: string,
  quantity: number,
  unitCost: number,
  installedCapacity: string | undefined,
  basis: string
): BomLineItem {
  return {
    id,
    section,
    item,
    description,
    unit,
    quantity,
    unitCost,
    installedCapacity,
    basis
  };
}

function findComponent(components: SolarComponent[], id: string) {
  return components.find((component) => component.id === id) ?? components[0];
}

function componentWarnings(
  sizing: SizingResult,
  installed: {
    installedPvKwp: number;
    installedBatteryKwh: number;
    installedInverterKw: number;
    installedGeneratorKva: number;
  }
): Warning[] {
  const warnings: Warning[] = [];
  pushCapacityWarning(warnings, "PV module selection", installed.installedPvKwp, sizing.pvKwp, "kWp");
  pushCapacityWarning(warnings, "Battery selection", installed.installedBatteryKwh, sizing.batteryNominalKwh, "kWh");
  pushCapacityWarning(warnings, "Inverter selection", installed.installedInverterKw, sizing.inverterKw, "kW");
  pushCapacityWarning(warnings, "Generator selection", installed.installedGeneratorKva, sizing.generatorKva, "kVA");
  return warnings;
}

function pushCapacityWarning(warnings: Warning[], label: string, installed: number, required: number, unit: string) {
  if (installed < required * 0.98) {
    warnings.push({ severity: "critical", message: `${label} is undersized: ${round(installed)} ${unit} installed vs ${round(required)} ${unit} required.` });
  }
  if (installed > required * 1.35) {
    warnings.push({ severity: "warning", message: `${label} is much larger than required: ${round(installed)} ${unit} installed vs ${round(required)} ${unit} required.` });
  }
}

function round(value: number) {
  return Number(value.toFixed(2));
}
