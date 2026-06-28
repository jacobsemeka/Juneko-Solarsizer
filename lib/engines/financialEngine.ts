import type { FinancialResult, LoadSummary, ProjectModel, SizingResult } from "../types/projectTypes";

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

export function calculateFinancials(project: ProjectModel, load: LoadSummary, sizing: SizingResult): FinancialResult {
  const f = project.financial;
  const pv = sizing.pvKwp * f.pvCostPerKwp;
  const battery = sizing.batteryNominalKwh * f.batteryCostPerKwh;
  const inverter = sizing.inverterKw * f.inverterCostPerKw;
  const generator = sizing.generatorKva * f.generatorCostPerKva;
  const distribution = f.distributionNetworkCost;
  const epc = (pv + battery + inverter + generator + distribution) * f.epcPercent;
  const development = f.developmentCost;
  const grossCapex = pv + battery + inverter + generator + distribution + epc + development;
  const grant = f.grantAmount ?? 0;
  const subsidy = grossCapex * (f.subsidyPercent ?? 0);
  const totalCapex = Math.max(0, grossCapex - grant - subsidy);
  const dieselEnergyKwh = load.annualEnergyDemandKwh * Math.max(0, 1 - sizing.renewableFraction / 100);
  const dieselCost = dieselEnergyKwh * f.generatorFuelConsumptionLitrePerKwh * f.dieselPricePerLitre;
  const annualOpex = totalCapex * f.annualOmPercent + dieselCost;
  const collectionEfficiency = f.collectionEfficiency ?? 0.9;
  const grossRevenue = load.annualEnergyDemandKwh * f.targetTariffPerKwh + (f.anchorCustomerRevenue ?? 0);
  const annualRevenue = grossRevenue * collectionEfficiency;
  const collectionLosses = grossRevenue - annualRevenue;
  const ebitda = annualRevenue - annualOpex;
  const batteryReplacementCost = battery * 0.82;
  const cashFlows = buildCashFlows(totalCapex, annualRevenue, annualOpex, batteryReplacementCost, f.batteryReplacementYear, f.projectLifetimeYears, f.demandGrowthPercent);
  const npv = cashFlows.reduce((sum, item) => sum + item.cashFlow / (1 + f.discountRate) ** item.year, 0);
  const irr = approximateIrr(cashFlows.map((item) => item.cashFlow));
  const lifetimeEnergy = lifetimeEnergyDemand(load.annualEnergyDemandKwh, f.demandGrowthPercent, f.projectLifetimeYears);
  const lcoe = (totalCapex + annualOpex * f.projectLifetimeYears + batteryReplacementCost) / lifetimeEnergy;
  const requiredTariff = (totalCapex / f.projectLifetimeYears + annualOpex + batteryReplacementCost / f.projectLifetimeYears) / Math.max(load.annualEnergyDemandKwh * collectionEfficiency, 1);

  return {
    capex: {
      pv: round(pv),
      battery: round(battery),
      inverter: round(inverter),
      generator: round(generator),
      distribution: round(distribution),
      epc: round(epc),
      development: round(development),
      total: round(totalCapex)
    },
    annualOpex: round(annualOpex),
    dieselCost: round(dieselCost),
    batteryReplacementCost: round(batteryReplacementCost),
    annualRevenue: round(annualRevenue),
    collectionLosses: round(collectionLosses),
    cashFlows,
    npv: round(npv),
    irr: round(irr * 100),
    paybackYears: round(payback(cashFlows)),
    lcoe: round(lcoe),
    requiredTariff: round(requiredTariff),
    ebitda: round(ebitda)
  };
}

function buildCashFlows(totalCapex: number, annualRevenue: number, annualOpex: number, batteryReplacementCost: number, replacementYear: number, years: number, growth: number) {
  const cashFlows = [{ year: 0, cashFlow: -totalCapex, cumulative: -totalCapex }];
  let cumulative = -totalCapex;
  for (let year = 1; year <= years; year += 1) {
    const multiplier = (1 + growth) ** (year - 1);
    const replacement = year === replacementYear ? batteryReplacementCost : 0;
    const cashFlow = annualRevenue * multiplier - annualOpex * multiplier - replacement;
    cumulative += cashFlow;
    cashFlows.push({ year, cashFlow: round(cashFlow), cumulative: round(cumulative) });
  }
  return cashFlows;
}

function lifetimeEnergyDemand(firstYear: number, growth: number, years: number) {
  return Array.from({ length: years }, (_, index) => firstYear * (1 + growth) ** index).reduce((a, b) => a + b, 0);
}

function payback(cashFlows: Array<{ year: number; cumulative: number }>) {
  const hit = cashFlows.find((item) => item.year > 0 && item.cumulative >= 0);
  return hit ? hit.year : cashFlows[cashFlows.length - 1].year;
}

function approximateIrr(cashFlows: number[]) {
  let rate = 0.12;
  for (let i = 0; i < 60; i += 1) {
    const npv = cashFlows.reduce((sum, cf, year) => sum + cf / (1 + rate) ** year, 0);
    const derivative = cashFlows.reduce((sum, cf, year) => year === 0 ? sum : sum - (year * cf) / (1 + rate) ** (year + 1), 0);
    if (Math.abs(derivative) < 1e-9) break;
    rate -= npv / derivative;
    if (!Number.isFinite(rate)) return 0;
  }
  return Math.max(-0.99, Math.min(2, rate));
}
