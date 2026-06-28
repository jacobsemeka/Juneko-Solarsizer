import { ChartCard } from "@/components/ChartCard";
import { SensitivityChart } from "@/components/SensitivityChart";
import { calculateFinancials } from "@/lib/engines/financialEngine";
import { calculateLoadSummary, calculateSizing } from "@/lib/engines/sizingEngine";
import { sampleProject } from "@/lib/sampleProject";
import type { ProjectModel } from "@/lib/types";

export default function SensitivityPage() {
  const data = sensitivityData();
  return (
    <div className="grid gap-5">
      <ChartCard title="Sensitivity Tornado: Required Tariff (NGN/kWh)"><SensitivityChart data={data} /></ChartCard>
      <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
        <h2 className="text-lg font-extrabold">Variables Tested</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">Diesel price, battery cost, PV cost, exchange rate proxy, demand growth, tariff and discount rate are varied around the sample project to show investment sensitivity. MVP uses deterministic scenarios; Monte Carlo can be added later.</p>
      </section>
    </div>
  );
}

function sensitivityData() {
  const scenarios: Array<[string, (p: ProjectModel, factor: number) => void]> = [
    ["Diesel price", (p, f) => { p.financial.dieselPricePerLitre *= f; }],
    ["Battery cost", (p, f) => { p.financial.batteryCostPerKwh *= f; }],
    ["PV cost", (p, f) => { p.financial.pvCostPerKwp *= f; }],
    ["Exchange rate", (p, f) => { p.setup.exchangeRate *= f; p.financial.pvCostPerKwp *= f; }],
    ["Demand growth", (p, f) => { p.financial.demandGrowthPercent *= f; }],
    ["Discount rate", (p, f) => { p.financial.discountRate *= f; }]
  ];

  return scenarios.map(([variable, mutate]) => {
    const low = runCase(mutate, 0.8);
    const high = runCase(mutate, 1.2);
    return { variable, low, high };
  });
}

function runCase(mutate: (p: ProjectModel, factor: number) => void, factor: number) {
  const project = structuredClone(sampleProject) as ProjectModel;
  mutate(project, factor);
  const load = calculateLoadSummary(project.loads);
  const sizing = calculateSizing(project, load);
  return calculateFinancials(project, load, sizing).requiredTariff;
}
