import type { FinancialResult, LoadSummary, ProjectModel } from "@/lib/types";

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

type BomBackedFinancialOptions = {
  annualRevenue?: number;
  annualOpex?: number;
  batteryReplacementCost?: number;
};

export function createBomBackedFinancials(
  financial: FinancialResult,
  project: ProjectModel,
  load: LoadSummary,
  bomCapex: number,
  options: BomBackedFinancialOptions = {}
): FinancialResult {
  const annualRevenue = options.annualRevenue ?? financial.annualRevenue;
  const annualOpex = options.annualOpex ?? bomCapex * project.financial.annualOmPercent + financial.dieselCost;
  const batteryReplacementCost = options.batteryReplacementCost ?? financial.batteryReplacementCost;
  const cashFlows = buildCashFlows(
    bomCapex,
    annualRevenue,
    annualOpex,
    batteryReplacementCost,
    project.financial.batteryReplacementYear,
    project.financial.projectLifetimeYears,
    project.financial.demandGrowthPercent
  );
  const npv = cashFlows.reduce((sum, item) => sum + item.cashFlow / (1 + project.financial.discountRate) ** item.year, 0);
  const lifetimeEnergy = lifetimeEnergyDemand(load.annualEnergyDemandKwh, project.financial.demandGrowthPercent, project.financial.projectLifetimeYears);
  const collectionEfficiency = project.financial.collectionEfficiency ?? 0.9;
  const lcoe = (bomCapex + annualOpex * project.financial.projectLifetimeYears + batteryReplacementCost) / Math.max(lifetimeEnergy, 1);
  const requiredTariff = (bomCapex / project.financial.projectLifetimeYears + annualOpex + batteryReplacementCost / project.financial.projectLifetimeYears) / Math.max(load.annualEnergyDemandKwh * collectionEfficiency, 1);

  return {
    ...financial,
    capex: {
      ...financial.capex,
      total: round(bomCapex)
    },
    annualOpex: round(annualOpex),
    annualRevenue: round(annualRevenue),
    batteryReplacementCost: round(batteryReplacementCost),
    cashFlows,
    npv: round(npv),
    irr: round(approximateIrr(cashFlows.map((item) => item.cashFlow)) * 100),
    paybackYears: round(payback(cashFlows)),
    lcoe: round(lcoe),
    requiredTariff: round(requiredTariff),
    ebitda: round(annualRevenue - annualOpex)
  };
}

function buildCashFlows(totalCapex: number, annualRevenue: number, annualOpex: number, batteryReplacementCost: number, replacementYear: number, years: number, growth: number) {
  const cashFlows = [{ year: 0, cashFlow: -round(totalCapex), cumulative: -round(totalCapex) }];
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
  for (let index = 0; index < 60; index += 1) {
    const npv = cashFlows.reduce((sum, cashFlow, year) => sum + cashFlow / (1 + rate) ** year, 0);
    const derivative = cashFlows.reduce((sum, cashFlow, year) => year === 0 ? sum : sum - (year * cashFlow) / (1 + rate) ** (year + 1), 0);
    if (Math.abs(derivative) < 1e-9) break;
    rate -= npv / derivative;
    if (!Number.isFinite(rate)) return 0;
  }
  return Math.max(-0.99, Math.min(2, rate));
}
