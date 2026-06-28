import { sampleProject } from "./sampleProject";
import type { ProjectModel } from "./types";

export type ReportProjectId = "rural-mini-grid" | "kano-industrial" | "lekki-estate" | "benue-farm";

export type ReportProjectOption = {
  id: ReportProjectId;
  name: string;
  location: string;
  scenario: "Grid-Tie" | "Hybrid" | "Off-Grid" | "Microgrid";
  architecture: string;
  distribution: string;
  backupStrategy: string;
};

type ReportProjectRecord = ReportProjectOption & {
  project: ProjectModel;
};

const kanoIndustrialProject: ProjectModel = {
  ...sampleProject,
  setup: {
    ...sampleProject.setup,
    name: "Kano Industrial Hybrid System",
    community: "Sharada Industrial Estate",
    state: "Kano",
    latitude: 12.01,
    longitude: 8.52,
    projectType: "ci-microgrid",
    gridAvailability: "weak-grid",
    targetReliability: 98
  },
  loads: [
    { id: "factory-base", label: "Factory base load", quantity: 1, powerKw: 42, hoursPerDay: 16, daytimePercent: 72, nighttimePercent: 28 },
    { id: "motors", label: "Motor loads", quantity: 12, powerKw: 4.5, hoursPerDay: 7, daytimePercent: 88, nighttimePercent: 12 },
    { id: "cold-storage", label: "Cold storage", quantity: 3, powerKw: 7.5, hoursPerDay: 20, daytimePercent: 55, nighttimePercent: 45 },
    { id: "office", label: "Office and lighting", quantity: 1, powerKw: 18, hoursPerDay: 10, daytimePercent: 85, nighttimePercent: 15 },
    { id: "welding", label: "Welding bay", quantity: 4, powerKw: 8, hoursPerDay: 5, daytimePercent: 95, nighttimePercent: 5 }
  ],
  technical: {
    ...sampleProject.technical,
    autonomyDays: 0.5,
    reserveMarginPercent: 18,
    distributionLosses: 0.04
  },
  financial: {
    ...sampleProject.financial,
    distributionNetworkCost: 30000000,
    targetTariffPerKwh: 320,
    dieselPricePerLitre: 1300,
    discountRate: 0.15
  }
};

const lekkiEstateProject: ProjectModel = {
  ...sampleProject,
  setup: {
    ...sampleProject.setup,
    name: "Lekki Estate Grid-Tie",
    community: "Lekki Estate",
    state: "Lagos",
    latitude: 6.45,
    longitude: 3.52,
    projectType: "ci-microgrid",
    gridAvailability: "grid-connected",
    targetReliability: 95
  },
  loads: [
    { id: "homes", label: "Estate homes", quantity: 80, powerKw: 0.42, hoursPerDay: 9, daytimePercent: 45, nighttimePercent: 55 },
    { id: "common-area", label: "Common area services", quantity: 1, powerKw: 18, hoursPerDay: 14, daytimePercent: 55, nighttimePercent: 45 },
    { id: "pumps", label: "Water pumps", quantity: 4, powerKw: 3, hoursPerDay: 4, daytimePercent: 85, nighttimePercent: 15 },
    { id: "security", label: "Security and gatehouse", quantity: 1, powerKw: 6, hoursPerDay: 24, daytimePercent: 50, nighttimePercent: 50 }
  ],
  technical: {
    ...sampleProject.technical,
    autonomyDays: 0.25,
    reserveMarginPercent: 12,
    distributionLosses: 0.03
  },
  financial: {
    ...sampleProject.financial,
    batteryCostPerKwh: 0,
    generatorCostPerKva: 0,
    distributionNetworkCost: 12000000,
    targetTariffPerKwh: 225,
    discountRate: 0.14
  }
};

const benueFarmProject: ProjectModel = {
  ...sampleProject,
  setup: {
    ...sampleProject.setup,
    name: "Benue Farm Off-Grid",
    community: "Makurdi Farm Cluster",
    state: "Benue",
    latitude: 7.73,
    longitude: 8.54,
    projectType: "rural-community",
    gridAvailability: "off-grid",
    targetReliability: 98
  },
  loads: [
    { id: "irrigation", label: "Irrigation pumps", quantity: 6, powerKw: 4, hoursPerDay: 5, daytimePercent: 100, nighttimePercent: 0 },
    { id: "processing", label: "Crop processing", quantity: 3, powerKw: 5, hoursPerDay: 6, daytimePercent: 95, nighttimePercent: 5 },
    { id: "cold-room", label: "Farm cold room", quantity: 1, powerKw: 6, hoursPerDay: 18, daytimePercent: 60, nighttimePercent: 40 },
    { id: "housing", label: "Worker housing", quantity: 25, powerKw: 0.16, hoursPerDay: 8, daytimePercent: 35, nighttimePercent: 65 }
  ],
  technical: {
    ...sampleProject.technical,
    autonomyDays: 1.5,
    reserveMarginPercent: 25,
    distributionLosses: 0.05
  },
  financial: {
    ...sampleProject.financial,
    distributionNetworkCost: 18000000,
    targetTariffPerKwh: 380,
    dieselPricePerLitre: 1280,
    discountRate: 0.17
  }
};

export const reportProjects: ReportProjectRecord[] = [
  {
    id: "rural-mini-grid",
    name: "Rural Mini-grid Pilot",
    location: "Kura Cluster, Kano",
    scenario: "Microgrid",
    architecture: "PV + BESS + Generator",
    distribution: "Village network",
    backupStrategy: "Generator dispatch",
    project: sampleProject
  },
  {
    id: "kano-industrial",
    name: "Kano Industrial Hybrid System",
    location: "Sharada Industrial Estate, Kano",
    scenario: "Hybrid",
    architecture: "PV + BESS + Grid/Diesel",
    distribution: "Behind-the-meter C&I",
    backupStrategy: "Grid and generator backup",
    project: kanoIndustrialProject
  },
  {
    id: "lekki-estate",
    name: "Lekki Estate Grid-Tie",
    location: "Lekki Estate, Lagos",
    scenario: "Grid-Tie",
    architecture: "PV + Grid",
    distribution: "Estate interconnection",
    backupStrategy: "Grid dependent",
    project: lekkiEstateProject
  },
  {
    id: "benue-farm",
    name: "Benue Farm Off-Grid",
    location: "Makurdi Farm Cluster, Benue",
    scenario: "Off-Grid",
    architecture: "PV + BESS + Generator",
    distribution: "Farm distribution",
    backupStrategy: "Generator backup",
    project: benueFarmProject
  }
];

export function getReportProject(id: ReportProjectId) {
  return reportProjects.find((item) => item.id === id) ?? reportProjects[0];
}
