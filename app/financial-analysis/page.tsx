import { CashFlowChart } from "@/components/CashFlowChart";
import { ChartCard } from "@/components/ChartCard";
import { MetricCard } from "@/components/MetricCard";
import { WarningBadge } from "@/components/WarningBadge";
import { calculateFinancials } from "@/lib/engines/financialEngine";
import { calculateLoadSummary, calculateSizing } from "@/lib/engines/sizingEngine";
import { validateFinancial as financialWarnings } from "@/lib/engines/validationEngine";
import { formatMoney } from "@/lib/formatters";
import { sampleProject } from "@/lib/sampleProject";

const money = formatMoney;

export default function FinancialAnalysisPage() {
  const load = calculateLoadSummary(sampleProject.loads);
  const sizing = calculateSizing(sampleProject, load);
  const financial = calculateFinancials(sampleProject, load, sizing);
  const warnings = financialWarnings(sampleProject, financial);
  return (
    <div className="grid gap-5">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total CAPEX" value={money(financial.capex.total)} />
        <MetricCard label="Annual OPEX" value={money(financial.annualOpex)} />
        <MetricCard label="NPV" value={money(financial.npv)} tone={financial.npv > 0 ? "green" : "gold"} />
        <MetricCard label="IRR" value={`${financial.irr}%`} />
        <MetricCard label="Payback" value={`${financial.paybackYears} years`} />
        <MetricCard label="LCOE" value={`${money(financial.lcoe)}/kWh`} />
        <MetricCard label="Required tariff" value={`${money(financial.requiredTariff)}/kWh`} tone="gold" />
        <MetricCard label="EBITDA" value={money(financial.ebitda)} />
      </section>
      <ChartCard title="Annual Cash Flow"><CashFlowChart data={financial.cashFlows} /></ChartCard>
      <section className="grid gap-2">{warnings.map((warning) => <WarningBadge key={warning.message} warning={warning} />)}</section>
    </div>
  );
}
