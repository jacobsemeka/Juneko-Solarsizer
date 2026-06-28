"use client";

import { useState } from "react";
import { EnergyFlowChart } from "@/components/EnergyFlowChart";
import { LoadProfileChart } from "@/components/LoadProfileChart";
import { MonthlyPerformanceChart } from "@/components/MonthlyPerformanceChart";
import { ReportWorkspaceHeader, type ReportType } from "@/components/reports/ReportWorkspaceHeader";
import { calculateFinancials } from "@/lib/engines/financialEngine";
import { calculateLoadSummary, calculateSizing } from "@/lib/engines/sizingEngine";
import { formatMoney } from "@/lib/formatters";
import { getReportProject, type ReportProjectId } from "@/lib/reportProjects";
import type { LoadSummary, ProjectModel } from "@/lib/types";

const money = formatMoney;
type ReportSectionId =
  | "overview"
  | "architecture"
  | "results"
  | "load"
  | "energy"
  | "monthly"
  | "battery"
  | "economics"
  | "validation"
  | "assumptions"
  | "export";

export default function ReportPage() {
  const [projectId, setProjectId] = useState<ReportProjectId>("rural-mini-grid");
  const [reportType, setReportType] = useState<ReportType>("Engineering Report");
  const [activeSection, setActiveSection] = useState<ReportSectionId>("overview");
  const selectedProject = getReportProject(projectId);
  const project = selectedProject.project;
  const load = calculateLoadSummary(project.loads);
  const sizing = calculateSizing(project, load);
  const financial = calculateFinancials(project, load, sizing);
  const monthlyGeneration = sizing.pvAnnualGenerationKwh / 12;
  const monthlyLoad = load.dailyEnergyKwh * 30.4;
  const dieselLitres = financial.dieselCost / Math.max(project.financial.dieselPricePerLitre, 1);
  const energyFlow = buildEnergyFlow(load.dailyEnergyKwh * 365, sizing.renewableFraction, project.setup.gridAvailability !== "off-grid");
  const monthlyPerformance = buildMonthlyPerformance(sizing.pvAnnualGenerationKwh, load.dailyEnergyKwh * 365);
  const batteryLifeYears = estimateBatteryLifeYears(sizing.batteryCyclesPerYear);
  const sectionVisibility = getReportSectionVisibility(reportType);
  const reportSections = [
    { id: "overview", label: "Overview", visible: true },
    { id: "architecture", label: "Architecture", visible: sectionVisibility.architecture },
    { id: "results", label: "Sizing Results", visible: true },
    { id: "load", label: "Load Profile", visible: sectionVisibility.loadProfile },
    { id: "energy", label: "Energy Flow", visible: true },
    { id: "monthly", label: "Monthly Performance", visible: sectionVisibility.monthlyPerformance },
    { id: "battery", label: "Battery Analysis", visible: sectionVisibility.batteryAnalysis },
    { id: "economics", label: "Economic Snapshot", visible: sectionVisibility.economicSnapshot },
    { id: "validation", label: "Validation", visible: true },
    { id: "assumptions", label: "Assumptions", visible: sectionVisibility.assumptions },
    { id: "export", label: "Export", visible: true }
  ] satisfies Array<{ id: ReportSectionId; label: string; visible: boolean }>;
  const visibleReportSections = reportSections.filter((section) => section.visible);
  const activeReportSection = visibleReportSections.some((section) => section.id === activeSection) ? activeSection : visibleReportSections[0].id;

  return (
    <div className="grid gap-5">
      <ReportWorkspaceHeader projectId={projectId} onProjectChange={setProjectId} reportType={reportType} onReportTypeChange={setReportType} />
      <section className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="rounded-md border border-line bg-white p-3 shadow-sm lg:sticky lg:top-4 lg:self-start">
          <div className="px-2 py-2 text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Report Sections</div>
          <div className="grid gap-1">
            {visibleReportSections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`rounded-md px-3 py-2 text-left text-[13px] font-medium transition ${
                  activeReportSection === section.id ? "bg-[#0d6b45] text-white" : "text-ink hover:bg-[#f8faf8] hover:text-[#0d6b45]"
                }`}
              >
                {section.label}
              </button>
            ))}
          </div>
        </aside>
        <div className="min-w-0">
          {activeReportSection === "overview" ? (
            <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
              <ReportPanel eyebrow="Recommended System" title="System recommendation">
                <div className="grid gap-3 sm:grid-cols-2">
                  <ReportMetric label="PV Array" value={`${format(sizing.pvKwp)} kWp`} />
                  <ReportMetric label="Battery Storage" value={`${format(sizing.batteryNominalKwh / 1000)} MWh`} />
                  <ReportMetric label="Inverter Capacity" value={`${format(sizing.inverterKw)} kW`} />
                  <ReportMetric label="Backup Generator" value={`${format(sizing.generatorKva)} kVA`} />
                  <ReportMetric label="Renewable Fraction" value={`${format(sizing.renewableFraction)}%`} />
                </div>
              </ReportPanel>
              <ReportPanel eyebrow="Project Summary" title="Base project">
                <div className="grid gap-3">
                  <ReportMetric label="Location" value={`${project.setup.community}, ${project.setup.state}`} />
                  <ReportMetric label="Scenario" value={selectedProject.scenario} />
                  <ReportMetric label="Annual Load" value={`${format((load.dailyEnergyKwh * 365) / 1000)} MWh/year`} />
                  <ReportMetric label="Daily Load" value={`${format(load.dailyEnergyKwh)} kWh/day`} />
                  <ReportMetric label="Peak Load" value={`${format(load.peakDemandKw)} kW`} />
                  <ReportMetric label="Design Life" value={`${project.financial.projectLifetimeYears} years`} />
                </div>
              </ReportPanel>
            </section>
          ) : null}
      {activeReportSection === "architecture" && sectionVisibility.architecture ? (
        <ReportPanel eyebrow="System Architecture" title="Selected topology">
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
            <ArchitectureDiagram sizing={sizing} scenario={selectedProject.scenario} distribution={selectedProject.distribution} />
            <ArchitectureSummary
              scenario={selectedProject.scenario}
              architecture={selectedProject.architecture}
              distribution={selectedProject.distribution}
              backupStrategy={selectedProject.backupStrategy}
            />
          </div>
        </ReportPanel>
      ) : null}
      {activeReportSection === "results" ? (
      <ReportPanel eyebrow="Key Sizing Results" title="Technical, financial and operational outputs">
        <div className="grid gap-5">
          <ResultGroup title="Technical">
            <ReportMetric label="PV Size" value={`${format(sizing.pvKwp)} kWp`} />
            <ReportMetric label="Battery Size" value={`${format(sizing.batteryNominalKwh)} kWh`} />
            <ReportMetric label="Inverter Size" value={`${format(sizing.inverterKw)} kW`} />
            <ReportMetric label="Generator Size" value={`${format(sizing.generatorKva)} kVA`} />
            <ReportMetric label="Renewable Fraction" value={`${format(sizing.renewableFraction)}%`} />
            <ReportMetric label="Reliability" value={`${format(sizing.reliabilityEstimate)}%`} />
          </ResultGroup>
          {sectionVisibility.keyFinancial ? (
            <ResultGroup title="Financial">
              <ReportMetric label="CAPEX" value={money(financial.capex.total)} />
              <ReportMetric label="OPEX" value={money(financial.annualOpex)} />
              <ReportMetric label="LCOE" value={`${money(financial.lcoe)}/kWh`} />
              <ReportMetric label="Required Tariff" value={`${money(financial.requiredTariff)}/kWh`} />
              <ReportMetric label="IRR" value={`${format(financial.irr)}%`} />
              <ReportMetric label="Payback" value={`${format(financial.paybackYears)} years`} />
            </ResultGroup>
          ) : null}
          {sectionVisibility.operational ? (
            <ResultGroup title="Operational">
              <ReportMetric label="Annual Generation" value={`${format(sizing.pvAnnualGenerationKwh / 1000)} MWh/year`} />
              <ReportMetric label="Annual Load" value={`${format((load.dailyEnergyKwh * 365) / 1000)} MWh/year`} />
              <ReportMetric label="Battery Cycles" value={`${format(sizing.batteryCyclesPerYear)} cycles/year`} />
              <ReportMetric label="Diesel Consumption" value={`${format(dieselLitres)} L/year`} />
              <ReportMetric label="Curtailment" value={`${format(sizing.excessEnergyKwh / 1000)} MWh/year`} />
            </ResultGroup>
          ) : null}
        </div>
      </ReportPanel>
      ) : null}
      {activeReportSection === "load" && sectionVisibility.loadProfile ? (
        <ReportPanel eyebrow="Load Profile" title="Demand summary">
          <div className="grid gap-5">
            <div className="grid gap-3 md:grid-cols-4">
              <ReportMetric label="Daily Energy" value={`${format(load.dailyEnergyKwh)} kWh/day`} />
              <ReportMetric label="Annual Energy" value={`${format((load.dailyEnergyKwh * 365) / 1000)} MWh/year`} />
              <ReportMetric label="Peak Demand" value={`${format(load.peakDemandKw)} kW`} />
              <ReportMetric label="Surge Demand" value={`${format(load.surgeDemandKw)} kW`} />
            </div>
            <div className="rounded-md border border-line bg-[#f8faf8] p-4">
              <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="text-[12px] font-medium leading-[1.2] text-ink">Daily Load Curve</h3>
                  <p className="mt-1 text-[11px] leading-[1.6] text-muted">24-hour representative profile used for battery and backup sizing.</p>
                </div>
                <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Load (kW) vs Hour of Day</div>
              </div>
              <div className="h-[320px] min-h-[320px]">
                <LoadProfileChart data={load.profile24h} />
              </div>
            </div>
          </div>
        </ReportPanel>
      ) : null}
      {activeReportSection === "energy" ? (
      <ReportPanel eyebrow="Energy Flow" title="Annual energy balance">
        <div className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
          <div className="rounded-md border border-line bg-[#f8faf8] p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-[12px] font-medium leading-[1.2] text-ink">Energy Source Mix</h3>
              <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Annual load served</span>
            </div>
            <div className="h-[260px] min-h-[260px]">
              <EnergyFlowChart data={energyFlow} />
            </div>
          </div>
          <div className="grid content-start gap-3">
            {energyFlow.map((item) => (
              <EnergyFlowRow key={item.name} item={item} />
            ))}
            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              <ReportMetric label="Load Served" value={`${format((load.dailyEnergyKwh * 365) / 1000)} MWh/year`} />
              <ReportMetric label="Renewable Fraction" value={`${format(sizing.renewableFraction)}%`} />
              <ReportMetric label="Generator Runtime" value={`${format(sizing.dieselRuntimeHoursPerYear)} h/year`} />
            </div>
          </div>
        </div>
      </ReportPanel>
      ) : null}
      {activeReportSection === "monthly" && sectionVisibility.monthlyPerformance ? (
        <ReportPanel eyebrow="Monthly Performance" title="Typical monthly output">
          <div className="grid gap-5">
            <div className="rounded-md border border-line bg-[#f8faf8] p-4">
              <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="text-[12px] font-medium leading-[1.2] text-ink">PV Generation vs Load</h3>
                  <p className="mt-1 text-[11px] leading-[1.6] text-muted">Monthly profile used to validate whether the selected PV size tracks annual demand.</p>
                </div>
                <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">MWh per month</div>
              </div>
              <div className="h-[320px] min-h-[320px]">
                <MonthlyPerformanceChart data={monthlyPerformance} />
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-4">
              <ReportMetric label="Annual PV Generation" value={`${format(sizing.pvAnnualGenerationKwh / 1000)} MWh/year`} />
              <ReportMetric label="Annual Load" value={`${format((load.dailyEnergyKwh * 365) / 1000)} MWh/year`} />
              <ReportMetric label="Average Daily PV" value={`${format(sizing.pvAnnualGenerationKwh / 365)} kWh/day`} />
              <ReportMetric label="Performance Ratio" value={`${format(project.technical.performanceRatio * 100)}%`} />
            </div>
          </div>
        </ReportPanel>
      ) : null}
      {activeReportSection === "battery" && sectionVisibility.batteryAnalysis ? (
        <ReportPanel eyebrow="Battery Analysis" title="Storage performance">
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              <ReportMetric label="Nominal Battery Size" value={`${format(sizing.batteryNominalKwh)} kWh`} />
              <ReportMetric label="Usable Capacity" value={`${format(sizing.batteryUsableKwh)} kWh`} />
              <ReportMetric label="Autonomy" value={`${project.technical.autonomyDays * 24} hours`} />
              <ReportMetric label="Cycles per Year" value={`${format(sizing.batteryCyclesPerYear)} /year`} />
              <ReportMetric label="Estimated Life" value={`${format(batteryLifeYears)} years`} />
              <ReportMetric label="Reserve SOC" value={`${format((project.technical.reserveSoc ?? 0.15) * 100)}%`} />
            </div>
            <div className="rounded-md border border-line bg-[#f8faf8] p-4">
              <h3 className="text-[12px] font-medium leading-[1.2] text-ink">Storage Sizing Basis</h3>
              <ul className="mt-3 grid gap-2 text-[13px] leading-[1.6] text-muted">
                <li>Battery size is driven by daily load, autonomy target, reserve SOC and usable depth of discharge.</li>
                <li>Cycle estimate helps validate replacement planning and long-term storage duty.</li>
                <li>For PV-only grid-tie scenarios, this section should show not applicable.</li>
              </ul>
            </div>
          </div>
        </ReportPanel>
      ) : null}
      {activeReportSection === "economics" && sectionVisibility.economicSnapshot ? (
        <ReportPanel eyebrow="Economic Snapshot" title="Simple project economics">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <ReportMetric label="CAPEX" value={money(financial.capex.total)} />
            <ReportMetric label="LCOE" value={`${money(financial.lcoe)}/kWh`} />
            <ReportMetric label="Required Tariff" value={`${money(financial.requiredTariff)}/kWh`} />
            <ReportMetric label="IRR" value={`${format(financial.irr)}%`} />
            <ReportMetric label="Payback" value={`${format(financial.paybackYears)} years`} />
          </div>
        </ReportPanel>
      ) : null}
      {activeReportSection === "validation" ? (
      <ReportPanel eyebrow="Validation & Warnings" title="Engineering review items">
        <div className="overflow-auto">
          <table className="w-full min-w-[780px] text-left text-[13px]">
            <thead className="border-y border-line bg-[#f7f9f7] uppercase text-muted">
              <tr>
                {["Design Check", "Status", "Engineering Note"].map((head) => (
                  <th key={head} className="px-3 py-2 font-medium">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {buildDesignValidation(project, load, sizing, financial).map((item) => (
                <tr key={item.check} className="border-b border-line last:border-0">
                  <td className="px-3 py-3 font-medium text-ink">
                    <span className={`mr-2 inline-block h-2 w-2 rounded-full align-middle ${validationDotClass(item.status)}`} />
                    {item.check}
                  </td>
                  <td className="px-3 py-3">
                    <ValidationStatus status={item.status} />
                  </td>
                  <td className="px-3 py-3 text-muted">{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ReportPanel>
      ) : null}
      {activeReportSection === "assumptions" && sectionVisibility.assumptions ? (
        <ReportPanel eyebrow="Design Assumptions" title="Assumption register">
          <div className="grid gap-4 xl:grid-cols-3">
            <AssumptionGroup
              title="Solar"
              items={[
                { label: "Peak Sun Hours", value: "5.5 h/day" },
                { label: "Performance Ratio", value: `${format(project.technical.performanceRatio * 100)}%` }
              ]}
            />
            <AssumptionGroup
              title="Battery"
              items={[
                { label: "Depth of Discharge", value: `${format(project.technical.depthOfDischarge * 100)}%` },
                { label: "Efficiency", value: `${format((project.technical.batteryEfficiency ?? 0.9) * 100)}%` },
                { label: "Reserve SOC", value: `${format((project.technical.reserveSoc ?? 0.15) * 100)}%` }
              ]}
            />
            <AssumptionGroup
              title="Financial"
              items={[
                { label: "Discount Rate", value: `${format(project.financial.discountRate * 100)}%` },
                { label: "Inflation", value: project.setup.inflationRate ? `${format(project.setup.inflationRate * 100)}%` : "Not set" },
                { label: "Diesel Price", value: money(project.financial.dieselPricePerLitre) },
                { label: "Project Life", value: `${project.financial.projectLifetimeYears} years` },
                { label: "Currency", value: project.setup.currency }
              ]}
            />
          </div>
        </ReportPanel>
      ) : null}
      {activeReportSection === "export" ? (
      <ReportPanel eyebrow="Export" title="Report outputs">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <ExportAction title="Export PDF" detail="Full report package" primary />
          <ExportAction title="Export Excel" detail="Sizing tables and assumptions" />
          <ExportAction title="Technical Report" detail="Engineering-focused output" />
          <ExportAction title="Executive Summary" detail="Short decision-ready summary" />
        </div>
      </ReportPanel>
      ) : null}
        </div>
      </section>
    </div>
  );
}

function ReportPanel({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-md border border-line bg-white p-5 shadow-sm">
      <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">{eyebrow}</div>
      <h2 className="mt-2 text-[13px] font-medium uppercase tracking-[0.06em] text-ink">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ResultGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[12px] font-medium leading-[1.2] text-ink">{title}</h3>
      <div className="mt-3 grid gap-3 md:grid-cols-3 xl:grid-cols-6">{children}</div>
    </div>
  );
}

function AssumptionGroup({ title, items }: { title: string; items: Array<{ label: string; value: string }> }) {
  return (
    <div className="rounded-md border border-line bg-[#f8faf8] p-4">
      <h3 className="text-[12px] font-medium leading-[1.2] text-ink">{title}</h3>
      <div className="mt-3 grid gap-3">
        {items.map((item) => (
          <div key={item.label} className="border-b border-line pb-2 last:border-0 last:pb-0">
            <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">{item.label}</div>
            <div className="mt-1 font-mono text-[13px] font-medium tabular-nums text-ink">{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExportAction({ title, detail, primary = false }: { title: string; detail: string; primary?: boolean }) {
  return (
    <button
      type="button"
      className={`rounded-md border p-4 text-left transition ${
        primary
          ? "border-[#0d6b45] bg-[#0d6b45] text-white shadow-sm hover:bg-[#095b39]"
          : "border-line bg-[#f8faf8] text-ink hover:border-[#0d6b45] hover:bg-[#eef8f1]"
      }`}
    >
      <span className="block text-[13px] font-medium leading-[1.2]">{title}</span>
      <span className={`mt-2 block text-[11px] leading-[1.6] ${primary ? "text-white/78" : "text-muted"}`}>{detail}</span>
    </button>
  );
}

function ReportMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-[#f8faf8] p-3">
      <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">{label}</div>
      <div data-kpi="true" className="mt-2 text-[26px] font-medium leading-[1.2] tabular-nums text-ink">{value}</div>
    </div>
  );
}

function EnergyFlowRow({ item }: { item: ReturnType<typeof buildEnergyFlow>[number] }) {
  return (
    <div className="grid gap-3 rounded-md border border-line bg-[#f8faf8] p-3 sm:grid-cols-[minmax(0,1fr)_120px_150px] sm:items-center">
      <div className="flex items-center gap-3">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
        <div>
          <div className="text-[12px] font-medium leading-[1.2] text-ink">{item.name}</div>
          <div className="mt-1 text-[11px] leading-[1.6] text-muted">{item.note}</div>
        </div>
      </div>
      <div data-kpi="true" className="text-[26px] font-medium leading-[1.2] tabular-nums text-ink">{format(item.value)}%</div>
      <div className="font-mono text-[13px] font-medium tabular-nums text-muted">{format(item.energyKwh / 1000)} MWh/year</div>
    </div>
  );
}

function ValidationStatus({ status }: { status: "Pass" | "Watch" | "Critical" }) {
  const className =
    status === "Pass"
      ? "border-[#b9dec8] bg-[#eef8f1] text-[#0d6b45]"
      : status === "Watch"
        ? "border-[#f0d690] bg-[#fff8e6] text-[#85620d]"
        : "border-red-200 bg-red-50 text-red-700";

  return <span className={`rounded border px-2 py-1 text-[11px] font-medium ${className}`}>{status}</span>;
}

function validationDotClass(status: "Pass" | "Watch" | "Critical") {
  if (status === "Pass") {
    return "bg-[#0d6b45]";
  }

  if (status === "Watch") {
    return "bg-[#efb429]";
  }

  return "bg-red-600";
}

function ArchitectureSummary({
  scenario,
  architecture,
  distribution,
  backupStrategy
}: {
  scenario: string;
  architecture: string;
  distribution: string;
  backupStrategy: string;
}) {
  const storage = scenario === "Grid-Tie" ? "Not included" : "Battery energy storage";
  const primarySource = scenario === "Grid-Tie" ? "Solar PV and grid" : "Solar PV";
  const controlStrategy =
    scenario === "Microgrid"
      ? "Microgrid controller"
      : scenario === "Hybrid"
        ? "Hybrid dispatch controller"
        : scenario === "Off-Grid"
          ? "Standalone inverter dispatch"
          : "Grid-synchronized inverter";

  return (
    <div className="rounded-md border border-line bg-[#f8faf8] p-4">
      <h3 className="text-[12px] font-medium leading-[1.2] text-ink">Architecture Summary</h3>
      <div className="mt-3 grid gap-3">
        <SummaryRow label="Scenario" value={scenario} />
        <SummaryRow label="Topology" value={architecture} />
        <SummaryRow label="Primary Source" value={primarySource} />
        <SummaryRow label="Storage" value={storage} />
        <SummaryRow label="Backup Source" value={backupStrategy} />
        <SummaryRow label="Distribution" value={distribution} />
        <SummaryRow label="Control Strategy" value={controlStrategy} />
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-line pb-2 last:border-0 last:pb-0">
      <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">{label}</div>
      <div className="mt-1 text-[13px] font-medium leading-[1.4] text-ink">{value}</div>
    </div>
  );
}

function ArchitectureDiagram({
  sizing,
  scenario,
  distribution
}: {
  sizing: ReturnType<typeof calculateSizing>;
  scenario: string;
  distribution: string;
}) {
  const hasBattery = scenario !== "Grid-Tie";
  const hasGenerator = scenario === "Hybrid" || scenario === "Off-Grid" || scenario === "Microgrid";
  const hasGrid = scenario === "Grid-Tie" || scenario === "Hybrid";
  const controllerLabel = scenario === "Microgrid" ? "Microgrid Controller" : scenario === "Grid-Tie" ? "Grid-Tie Inverter" : "Hybrid PCS";
  const loadLabel = scenario === "Microgrid" ? "Community Load" : scenario === "Grid-Tie" ? "Site Load / Grid" : "Critical Load";

  return (
    <div className="rounded-md border border-line bg-[#f8faf8] p-5">
      <div className="grid gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <DiagramNode title="PV Array" value={`${format(sizing.pvKwp)} kWp`} tone="source" />
          <FlowArrow />
          <DiagramNode title={controllerLabel} value={`${format(sizing.inverterKw)} kW`} tone="control" />
          <FlowArrow />
          {scenario === "Microgrid" ? (
            <>
              <DiagramNode title="Distribution Network" value={distribution} tone="network" />
              <FlowArrow />
            </>
          ) : null}
          <DiagramNode title={loadLabel} value={scenario === "Grid-Tie" ? "Grid synchronized" : "Served load"} tone="load" />
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {hasBattery ? (
            <AuxiliarySource
              title="Battery Storage"
              value={`${format(sizing.batteryNominalKwh / 1000)} MWh nominal`}
              note={`${format(sizing.batteryUsableKwh / 1000)} MWh usable`}
              tone="storage"
            />
          ) : (
            <AuxiliarySource title="Battery Storage" value="Not included" note="PV-only grid-tie topology" tone="muted" />
          )}
          {hasGenerator ? (
            <AuxiliarySource title="Generator Backup" value={`${format(sizing.generatorKva)} kVA`} note="Backup dispatch source" tone="backup" />
          ) : (
            <AuxiliarySource title="Generator Backup" value="Not included" note="Grid-dependent backup" tone="muted" />
          )}
          {hasGrid ? (
            <AuxiliarySource title="Grid Connection" value={scenario === "Hybrid" ? "Weak-grid support" : "Export/import capable"} note="Utility interface" tone="grid" />
          ) : (
            <AuxiliarySource title="Grid Connection" value="Not applicable" note="Standalone operating mode" tone="muted" />
          )}
        </div>

        <div className="rounded-md border border-line bg-white p-3">
          <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">Power Flow</div>
          <p className="mt-1 text-[13px] leading-[1.6] text-muted">
            {scenario === "Microgrid"
              ? "PV, battery and generator sources are coordinated by the microgrid controller before serving the distribution network."
              : scenario === "Hybrid"
                ? "PV, battery, grid and generator inputs are coordinated through the hybrid PCS to maintain load service."
                : scenario === "Off-Grid"
                  ? "PV and battery serve the load first, with generator backup when storage reaches reserve limits."
                  : "PV generation offsets site demand through a grid-synchronized inverter, with the utility grid maintaining service continuity."}
          </p>
        </div>
      </div>
    </div>
  );
}

function DiagramNode({ title, value, tone }: { title: string; value: string; tone: "source" | "control" | "network" | "load" }) {
  const toneClass =
    tone === "source"
      ? "border-[#b9dec8] bg-[#eef8f1]"
      : tone === "control"
        ? "border-[#c6d7ee] bg-[#eef4fb]"
        : tone === "network"
          ? "border-[#e5d7aa] bg-[#fff8e6]"
          : "border-line bg-white";

  return (
    <div className={`min-w-[180px] rounded-md border px-4 py-3 shadow-sm ${toneClass}`}>
      <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">{title}</div>
      <div className="mt-1 font-mono text-[13px] font-medium tabular-nums text-ink">{value}</div>
    </div>
  );
}

function AuxiliarySource({
  title,
  value,
  note,
  tone
}: {
  title: string;
  value: string;
  note: string;
  tone: "storage" | "backup" | "grid" | "muted";
}) {
  const dotClass =
    tone === "storage"
      ? "bg-[#1769aa]"
      : tone === "backup"
        ? "bg-[#ef9b20]"
        : tone === "grid"
          ? "bg-[#6b7280]"
          : "bg-[#b8c2bb]";

  return (
    <div className="rounded-md border border-line bg-white p-3">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${dotClass}`} />
        <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">{title}</div>
      </div>
      <div className="mt-2 font-mono text-[13px] font-medium tabular-nums text-ink">{value}</div>
      <div className="mt-1 text-[11px] leading-[1.6] text-muted">{note}</div>
    </div>
  );
}

function FlowArrow() {
  return (
    <div className="hidden flex-1 items-center md:flex">
      <div className="h-px flex-1 bg-[#b7c2bb]" />
      <div className="h-0 w-0 border-b-[5px] border-l-[8px] border-t-[5px] border-b-transparent border-l-[#8a968f] border-t-transparent" />
    </div>
  );
}

function format(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: value >= 100 ? 0 : 2 }).format(value);
}

function buildEnergyFlow(annualLoadKwh: number, renewableFraction: number, includeGrid: boolean) {
  const generatorShare = Math.max(0, 100 - renewableFraction);
  const gridShare = includeGrid ? Math.min(8, generatorShare * 0.35) : 0;
  const backupShare = Math.max(0, generatorShare - gridShare);
  const batteryShare = Math.min(16, Math.max(0, renewableFraction * 0.2));
  const pvShare = Math.max(0, renewableFraction - batteryShare);

  return [
    {
      name: "PV Energy",
      value: pvShare,
      energyKwh: annualLoadKwh * (pvShare / 100),
      color: "#0d6b45",
      note: "Direct solar contribution to served load"
    },
    {
      name: "Battery Energy",
      value: batteryShare,
      energyKwh: annualLoadKwh * (batteryShare / 100),
      color: "#1769aa",
      note: "Load served through stored PV energy"
    },
    {
      name: "Generator Energy",
      value: backupShare,
      energyKwh: annualLoadKwh * (backupShare / 100),
      color: "#ef9b20",
      note: "Diesel backup contribution"
    },
    {
      name: "Grid Energy",
      value: gridShare,
      energyKwh: annualLoadKwh * (gridShare / 100),
      color: "#6b7280",
      note: includeGrid ? "Grid import contribution" : "Not applicable for this topology"
    }
  ].filter((item) => item.value > 0 || item.name === "Grid Energy");
}

function buildMonthlyPerformance(annualPvKwh: number, annualLoadKwh: number) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const solarShape = [1.06, 1.08, 1.04, 0.98, 0.92, 0.88, 0.86, 0.9, 0.96, 1.03, 1.12, 1.17];
  const loadShape = [0.98, 0.98, 1.02, 1.03, 1.04, 1, 0.99, 1, 1.01, 1.02, 0.98, 0.95];
  const solarShapeTotal = solarShape.reduce((sum, value) => sum + value, 0);
  const loadShapeTotal = loadShape.reduce((sum, value) => sum + value, 0);

  return months.map((month, index) => ({
    month,
    pvGenerationMwh: (annualPvKwh * (solarShape[index] / solarShapeTotal)) / 1000,
    loadMwh: (annualLoadKwh * (loadShape[index] / loadShapeTotal)) / 1000
  }));
}

function estimateBatteryLifeYears(cyclesPerYear: number) {
  const warrantedCycles = 4200;
  return Math.min(15, warrantedCycles / Math.max(cyclesPerYear, 1));
}

function getReportSectionVisibility(reportType: ReportType) {
  if (reportType === "Executive Summary") {
    return {
      architecture: false,
      keyFinancial: false,
      operational: false,
      loadProfile: false,
      monthlyPerformance: false,
      batteryAnalysis: false,
      economicSnapshot: true,
      assumptions: false
    };
  }

  if (reportType === "Technical Report") {
    return {
      architecture: true,
      keyFinancial: false,
      operational: true,
      loadProfile: true,
      monthlyPerformance: true,
      batteryAnalysis: true,
      economicSnapshot: false,
      assumptions: true
    };
  }

  return {
    architecture: true,
    keyFinancial: true,
    operational: true,
    loadProfile: true,
    monthlyPerformance: true,
    batteryAnalysis: true,
    economicSnapshot: true,
    assumptions: true
  };
}

function buildDesignValidation(
  project: ProjectModel,
  load: LoadSummary,
  sizing: ReturnType<typeof calculateSizing>,
  financial: ReturnType<typeof calculateFinancials>
) {
  const reserveSoc = project.technical.reserveSoc ?? 0.15;
  const autonomyHours = project.technical.autonomyDays * 24;
  const usableAutonomyHours = sizing.batteryUsableKwh / Math.max(load.dailyEnergyKwh / 24, 1);

  return [
    {
      check: "Battery autonomy meets target",
      status: usableAutonomyHours >= autonomyHours ? "Pass" : "Critical",
      note: `${format(usableAutonomyHours)} hours available against ${format(autonomyHours)} hour target at ${format(reserveSoc * 100)}% reserve SOC.`
    },
    {
      check: "Generator properly sized",
      status: sizing.generatorKva >= sizing.inverterKw * 0.45 ? "Pass" : "Watch",
      note: "Backup capacity should cover surge support and low-solar operating periods."
    },
    {
      check: "Required tariff is high",
      status: financial.requiredTariff > 300 ? "Watch" : "Pass",
      note: `${money(financial.requiredTariff)}/kWh should be reviewed against customer affordability and tariff assumptions.`
    },
    {
      check: "Negative NPV",
      status: financial.npv < 0 ? "Critical" : "Pass",
      note: financial.npv < 0 ? "Current economics require tariff, CAPEX or OPEX review before approval." : "Modeled economics are positive under current assumptions."
    },
    {
      check: "Renewable fraction above 95%",
      status: sizing.renewableFraction >= 95 ? "Pass" : "Watch",
      note: `${format(sizing.renewableFraction)}% renewable fraction based on current scenario sizing output.`
    }
  ] as Array<{ check: string; status: "Pass" | "Watch" | "Critical"; note: string }>;
}
