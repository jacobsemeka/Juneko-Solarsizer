"use client";

import Link from "next/link";
import { useState } from "react";
import { calculateFinancials } from "@/lib/engines/financialEngine";
import { calculateLoadSummary } from "@/lib/engines/loadEngine";
import { calculateSizing, engineeringWarnings } from "@/lib/engines/sizingEngine";
import { sampleProject } from "@/lib/sampleProject";
import { DocumentsReportsLibrary } from "@/components/projects/DocumentsReportsLibrary";
import { ScenarioComparisonWorkbench } from "@/components/projects/ScenarioComparisonWorkbench";

const workspaceItems = [
  {
    title: "Project Information",
    status: "Ready",
    detail: `${sampleProject.setup.community}, ${sampleProject.setup.state} project identity, site and owner assumptions`,
    href: "/project-setup",
    action: "Open Project Information",
    items: ["Site", "Location", "Customer", "Currency"]
  },
  {
    title: "Load Profile",
    status: "Draft",
    detail: `${sampleProject.loads.length} customer and productive-use load records`,
    href: "/load-builder",
    action: "Open Load Profile",
    items: ["Customer Loads", "Productive Loads", "Hourly Demand", "Growth"]
  },
  {
    title: "System Design",
    status: "Ready",
    detail: "PV, battery, generator, grid connection, inverter and distribution assumptions",
    href: "/system-sizing",
    action: "Open System Design",
    items: ["PV", "Battery", "Generator", "Grid", "Inverter", "Distribution"]
  },
  {
    title: "Scenario Workbench",
    status: "Ready",
    detail: "Compare Grid-Tie, Hybrid, Off-Grid, Microgrid, Water Pumping and Streetlighting sizing pathways",
    href: "/scenarios/microgrid",
    action: "Open Scenario Workbench",
    items: ["Grid-Tie", "Hybrid", "Off-Grid", "Microgrid", "Water Pumping", "Streetlighting"]
  },
  {
    title: "Results & Validation",
    status: "Draft",
    detail: "Engineering outputs, warnings, checks and report readiness",
    href: "#validation",
    action: "Open Results & Validation",
    items: ["Sizing Results", "Warnings", "Data Quality", "Readiness"]
  },
  {
    title: "Reports & Documents",
    status: "Draft",
    detail: "Reports, attachments, exports and client documents",
    href: "/reports",
    action: "Open Reports & Documents",
    items: ["Reports", "Attachments", "Exports", "Client Files"]
  }
];

const scenarioWorkbench = [
  { title: "Grid-Tie", href: "/scenarios/grid-tie", status: "Complete", topology: "PV + grid", lastRun: "Today", reliability: "Grid dependent", primaryResult: "101.76 kWp PV" },
  { title: "Hybrid", href: "/scenarios/hybrid", status: "Running", topology: "PV + BESS + grid/diesel", lastRun: "In progress", reliability: "98%", primaryResult: "556.48 kWp PV / 2,727.55 kWh BESS" },
  { title: "Off-Grid", href: "/scenarios/off-grid", status: "Not Started", topology: "PV + BESS + generator", lastRun: "-", reliability: "-", primaryResult: "Awaiting run" },
  { title: "Microgrid", href: "/scenarios/microgrid", status: "Complete", topology: "Village microgrid", lastRun: "Today", reliability: "98%", primaryResult: "370.13 kWp PV / 2,061.13 kWh BESS" },
  { title: "Water Pumping", href: "/scenarios/water-pumping", status: "Not Started", topology: "PV pump + tank storage", lastRun: "-", reliability: "Water delivery target", primaryResult: "Awaiting hydraulic case" },
  { title: "Streetlighting", href: "/scenarios/streetlighting", status: "Not Started", topology: "Standalone solar lighting", lastRun: "-", reliability: "Night autonomy target", primaryResult: "Awaiting lighting layout" }
];

const timeline = [
  { event: "Updated battery assumptions", time: "Today", category: "Input" },
  { event: "Opened Microgrid scenario", time: "Today", category: "Scenario" },
  { event: "Ran Hybrid simulation", time: "Yesterday", category: "Model" },
  { event: "Created project", time: "3 days ago", category: "Project" },
  { event: "Uploaded load profile", time: "5 days ago", category: "Input" }
];

const completionItems = [
  { label: "Site Data", value: "Complete", percent: 100 },
  { label: "Load Data", value: "Complete", percent: 100 },
  { label: "Scenario Setup", value: "Complete", percent: 100 },
  { label: "Simulation", value: "70%", percent: 70 },
  { label: "Financials", value: "30%", percent: 30 },
  { label: "Report", value: "Not Started", percent: 0 }
];

type ProjectSectionId =
  | "header"
  | "completion"
  | "workspace"
  | "workbench"
  | "comparison"
  | "results"
  | "validation"
  | "documents"
  | "activity";

const projectSections = [
  { id: "header", label: "Project Header" },
  { id: "completion", label: "Project Completion" },
  { id: "workspace", label: "Engineering Workspace" },
  { id: "workbench", label: "Scenario Workbench" },
  { id: "comparison", label: "Scenario Comparison" },
  { id: "results", label: "Engineering Results" },
  { id: "validation", label: "Validation Warnings" },
  { id: "documents", label: "Documents" },
  { id: "activity", label: "Activity Timeline" }
] satisfies Array<{ id: ProjectSectionId; label: string }>;

export default function ProjectsPage() {
  const [activeSection, setActiveSection] = useState<ProjectSectionId>("header");
  const load = calculateLoadSummary(sampleProject.loads);
  const sizing = calculateSizing(sampleProject, load);
  const financial = calculateFinancials(sampleProject, load, sizing);
  const warnings = engineeringWarnings(sampleProject, load, sizing);
  const progress = 65;
  const comparisonRows = buildScenarioComparisonRows(sizing, financial);
  const scenarioSnapshots = buildScenarioSnapshots(load, sizing, financial);

  return (
    <div className="grid gap-5 text-ink dark:text-slate-100">
      <section className="rounded-md border border-line/90 bg-white p-5 shadow-panel dark:border-slate-800 dark:bg-slate-950">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
          <div>
            <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">Project Workspace</div>
            <h1 className="mt-2 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Project file and engineering control room</h1>
            <p className="mt-2 max-w-3xl text-[13px] leading-[1.6] text-muted dark:text-slate-400">
              Manage project identity, inputs, scenarios, results, validation, documents and activity from one structured workspace.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <InfoTile label="Project" value={sampleProject.setup.name} />
            <InfoTile label="Scenario Set" value="6 active" />
            <InfoTile label="Status" value="Draft" />
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="rounded-md border border-line bg-white p-3 shadow-sm lg:sticky lg:top-4 lg:self-start dark:border-slate-800 dark:bg-slate-950">
          <div className="px-2 py-2 text-[10px] font-medium uppercase tracking-[0.08em] text-muted dark:text-slate-500">Project Sections</div>
          <div className="grid gap-1">
            {projectSections.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={`rounded-md px-3 py-2 text-left text-[13px] font-medium transition ${
                  activeSection === section.id
                    ? "bg-[#0d6b45] text-white"
                    : "text-ink hover:bg-[#f8faf8] hover:text-[#0d6b45] dark:text-slate-200 dark:hover:bg-slate-900 dark:hover:text-emerald-300"
                }`}
              >
                {section.label}
              </button>
            ))}
          </div>
        </aside>

        <div className="min-w-0">
          {activeSection === "header" ? <ProjectHeader /> : null}
          {activeSection === "completion" ? <ProjectProgress progress={progress} missingInputs={["Field validation", "Tariff approval", "Final equipment quotes"]} /> : null}
          {activeSection === "workspace" ? <EngineeringWorkspace /> : null}
          {activeSection === "workbench" ? <ScenarioWorkbench /> : null}
          {activeSection === "comparison" ? <ScenarioComparisonWorkbench rows={comparisonRows} snapshots={scenarioSnapshots} /> : null}
          {activeSection === "results" ? <EngineeringResultsSnapshot load={load} sizing={sizing} financial={financial} /> : null}
          {activeSection === "validation" ? <ValidationWarnings warnings={warnings} /> : null}
          {activeSection === "documents" ? <DocumentsSection /> : null}
          {activeSection === "activity" ? <ActivityTimeline /> : null}
        </div>
      </section>
    </div>
  );
}

function ProjectHeader() {
  const headerMetadata = [
    { label: "Project Type", value: labelize(sampleProject.setup.projectType) },
    { label: "Currency", value: sampleProject.setup.currency },
    { label: "Created Date", value: "May 28, 2026" },
    { label: "Last Modified", value: "June 3, 2026" },
    { label: "Project Owner", value: "Emeka" },
    { label: "Version", value: "1.2" },
    { label: "Status", value: "Draft" }
  ];

  return (
    <section className="rounded-md border border-line/90 bg-white p-6 shadow-panel dark:border-slate-800 dark:bg-slate-950">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_680px]">
        <div>
          <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">Project Header</div>
          <h1 className="mt-2 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">{sampleProject.setup.name}</h1>
          <p className="mt-2 max-w-3xl text-[13px] leading-[1.6] text-muted dark:text-slate-400">{sampleProject.setup.community}, {sampleProject.setup.state}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/scenarios/microgrid" className="rounded-md border border-[#0d6b45] bg-[#0d6b45] px-4 py-2 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095b39]">
              Open Active Scenario
            </Link>
            <Link href="/reports" className="rounded-md border border-line bg-white px-4 py-2 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
              Export Project Pack
            </Link>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <InfoTile label="Project Name" value={sampleProject.setup.name} />
          <InfoTile label="Location" value={`${sampleProject.setup.community}, ${sampleProject.setup.state}`} />
          {headerMetadata.map((item) => (
            <InfoTile key={item.label} label={item.label} value={item.value} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectProgress({ progress, missingInputs }: { progress: number; missingInputs: string[] }) {
  return (
    <Section title="Project Completion">
      <div className="grid gap-5 rounded-md border border-line/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">Overall</div>
              <h3 data-kpi="true" className="mt-1 text-[28px] font-medium leading-[1.2] tabular-nums text-ink dark:text-white">{progress}% complete</h3>
            </div>
            <span className="text-[13px] font-medium text-muted dark:text-slate-400">Project completion tracker</span>
          </div>
          <div className="mt-5 h-3 rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full rounded-full bg-[#0d6b45]" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {completionItems.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-3 border-b border-line py-2.5 last:border-0 dark:border-slate-800">
                <span className="text-[13px] font-medium text-ink dark:text-white">{item.label}</span>
                <span className="text-[13px] text-muted dark:text-slate-400">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-md border border-line bg-[#f8faf8] p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">Remaining Items</div>
          <ul className="mt-3 list-disc space-y-2 pl-4 marker:text-[#0d6b45]">
            {missingInputs.map((item) => (
              <li key={item} className="text-[13px] leading-[1.6] text-muted dark:text-slate-400">{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

function EngineeringWorkspace() {
  return (
    <Section title="Engineering Workspace">
      <div className="grid gap-4 xl:grid-cols-2">
        {workspaceItems.map((item) => (
          <Link key={item.title} href={item.href} className="group rounded-md border border-line/90 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#0d6b45] hover:shadow-panel dark:border-slate-800 dark:bg-slate-950">
            <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[12px] font-medium leading-[1.2] text-ink dark:text-white">{item.title}</h3>
                  <span className="rounded border border-line bg-[#f7f9f7] px-2 py-1 text-[11px] font-medium text-muted dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">{item.status}</span>
                </div>
                <p className="mt-2 text-[13px] leading-[1.6] text-muted dark:text-slate-400">{item.detail}</p>
                <div className="mt-4 text-[13px] font-medium text-[#0d6b45] transition group-hover:translate-x-0.5 dark:text-emerald-300">{item.action} -&gt;</div>
              </div>
              <ul className="grid list-disc gap-x-8 gap-y-2 pl-4 marker:text-[#0d6b45] sm:grid-cols-2">
                {item.items.map((entry) => (
                  <li key={entry} className="text-[13px] font-normal leading-[1.6] text-muted dark:text-slate-400">
                    {entry}
                  </li>
                ))}
              </ul>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}

function ScenarioWorkbench() {
  const completedCount = scenarioWorkbench.filter((scenario) => scenario.status === "Complete").length;
  const runningCount = scenarioWorkbench.filter((scenario) => scenario.status === "Running").length;
  const notStartedCount = scenarioWorkbench.filter((scenario) => scenario.status === "Not Started").length;

  return (
    <Section title="Scenario Workbench">
      <div className="overflow-auto rounded-md border border-line/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-4 grid gap-3 md:grid-cols-4">
          <InfoTile label="Active Scenarios" value={`${scenarioWorkbench.length}`} />
          <InfoTile label="Completed" value={`${completedCount}`} />
          <InfoTile label="Running" value={`${runningCount}`} />
          <InfoTile label="Not Started" value={`${notStartedCount}`} />
        </div>
        <table className="w-full min-w-[1080px] text-left text-[13px]">
          <thead className="border-y border-line bg-[#f7f9f7] uppercase text-muted dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <tr>{["Scenario", "Status", "Topology", "Last Run", "Reliability", "Primary Result", "Actions"].map((head) => <th key={head} className="px-3 py-2 font-medium">{head}</th>)}</tr>
          </thead>
          <tbody>
            {scenarioWorkbench.map((scenario) => (
              <tr key={scenario.title} className="border-b border-line last:border-0 dark:border-slate-800">
                <td className="px-3 py-3 font-medium text-ink dark:text-white">{scenario.title}</td>
                <td className="px-3 py-3"><StatusChip status={scenario.status} /></td>
                <td className="px-3 py-3 text-muted dark:text-slate-400">{scenario.topology}</td>
                <td className="px-3 py-3 text-muted dark:text-slate-400">{scenario.lastRun}</td>
                <td className="px-3 py-3">{scenario.reliability}</td>
                <td className="px-3 py-3">{scenario.primaryResult}</td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap gap-2 text-[13px] font-medium">
                    <Link href={scenario.href} className="rounded border border-[#0d6b45] bg-[#0d6b45] px-2.5 py-1.5 text-white">Open</Link>
                    <a href="#scenario-comparison" className="rounded border border-line bg-white px-2.5 py-1.5 text-[#0d6b45] dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-300">Compare</a>
                    <button disabled className="cursor-not-allowed rounded border border-line bg-slate-50 px-2.5 py-1.5 text-muted/60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500">Duplicate</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function StatusChip({ status }: { status: string }) {
  const className =
    status === "Complete" || status === "Pass" || status === "Ready" || status === "Attached"
      ? "border-[#b9dec8] bg-[#eef8f1] text-[#0d6b45]"
      : status === "Running" || status === "Watch" || status === "Draft"
        ? "border-[#f0d690] bg-[#fff8e6] text-[#85620d]"
        : status === "Critical"
          ? "border-red-200 bg-red-50 text-red-700"
        : "border-line bg-[#f7f9f7] text-muted";

  return <span className={`rounded border px-2 py-1 text-[11px] font-medium ${className}`}>{status}</span>;
}

function EngineeringResultsSnapshot({
  load,
  sizing,
  financial
}: {
  load: ReturnType<typeof calculateLoadSummary>;
  sizing: ReturnType<typeof calculateSizing>;
  financial: ReturnType<typeof calculateFinancials>;
}) {
  const results = [
    { label: "Recommended PV", value: `${format(sizing.pvKwp * 0.94)} kWp`, detail: "Current selected microgrid topology" },
    { label: "Recommended Battery", value: `${format(sizing.batteryNominalKwh * 0.9)} kWh`, detail: `${format(sizing.batteryUsableKwh * 0.9)} kWh usable` },
    { label: "Recommended Generator", value: `${format(sizing.generatorKva * 0.93)} kVA`, detail: "Backup dispatch capacity" },
    { label: "Renewable Fraction", value: "98%", detail: `${format(load.dailyEnergyKwh)} kWh/day daily energy demand` },
    { label: "LCOE", value: `NGN ${format(financial.lcoe * 1.05)}/kWh`, detail: "Modeled energy cost" },
    { label: "Payback", value: `${format(financial.paybackYears)} years`, detail: "Simple payback estimate" }
  ];

  return (
    <Section title="Engineering Results Snapshot">
      <div className="rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">Current Selection</div>
            <h3 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Microgrid</h3>
          </div>
          <p className="max-w-md text-[13px] leading-[1.6] text-muted dark:text-slate-400">
            Results shown from the current engineering selection so users can inspect the sizing outcome without opening a report.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {results.map((item) => (
            <InfoTile key={item.label} label={item.label} value={item.value} detail={item.detail} />
          ))}
        </div>
      </div>
    </Section>
  );
}

function ValidationWarnings({ warnings }: { warnings: ReturnType<typeof engineeringWarnings> }) {
  const validationChecks = [
    { title: "Negative NPV", status: "Critical", note: "Financial model requires tariff, CAPEX, and OPEX review before approval." },
    { title: "High PV curtailment", status: "Watch", note: "Review PV-to-load balance after final hourly profile validation." },
    { title: "Generator oversized", status: "Watch", note: "Generator capacity should be checked against surge load and minimum loading." },
    { title: "Load growth not defined", status: "Watch", note: "Add growth assumptions for long-term microgrid sizing confidence." },
    { title: "Battery autonomy below target", status: "Pass", note: "Selected battery bank meets the current autonomy assumption." }
  ];
  const counts = validationChecks.reduce(
    (summary, check) => ({ ...summary, [check.status]: summary[check.status as keyof typeof summary] + 1 }),
    { Critical: 0, Watch: 0, Pass: 0 }
  );

  return (
    <Section title="Validation & Warnings">
      <div className="rounded-md border border-line/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-3 text-[13px] font-medium text-muted dark:text-slate-400">
          {counts.Critical} critical, {counts.Watch} watch, {counts.Pass} pass
        </div>
        <div className="overflow-auto">
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <thead className="border-y border-line bg-[#f7f9f7] uppercase text-muted dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <tr>{["Check", "Status", "Required Review"].map((head) => <th key={head} className="px-3 py-2 font-medium">{head}</th>)}</tr>
            </thead>
            <tbody>
              {validationChecks.map((check) => (
                <tr key={check.title} className="border-b border-line last:border-0 dark:border-slate-800">
                  <td className="px-3 py-3 font-medium text-ink dark:text-white">
                    <SeverityMarker status={check.status} />
                    {check.title}
                  </td>
                  <td className="px-3 py-3"><StatusChip status={check.status} /></td>
                  <td className="px-3 py-3 text-muted dark:text-slate-400">{check.note}</td>
                </tr>
              ))}
              {warnings.map((warning) => (
                <tr key={warning.message} className="border-b border-line last:border-0 dark:border-slate-800">
                  <td className="px-3 py-3 font-medium text-ink dark:text-white">
                    <SeverityMarker status={warning.severity === "critical" ? "Critical" : "Watch"} />
                    {warning.message}
                  </td>
                  <td className="px-3 py-3"><StatusChip status={warning.severity === "critical" ? "Critical" : "Watch"} /></td>
                  <td className="px-3 py-3 text-muted dark:text-slate-400">Generated from the current sizing engine output.</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Section>
  );
}

function SeverityMarker({ status }: { status: string }) {
  const className =
    status === "Critical"
      ? "bg-red-600"
      : status === "Watch"
        ? "bg-[#f59e0b]"
        : "bg-[#0d6b45]";

  return <span className={`mr-2 inline-block h-2 w-2 rounded-full align-middle ${className}`} />;
}

function DocumentsSection() {
  return (
    <Section title="Documents & Reports">
      <DocumentsReportsLibrary />
    </Section>
  );
}

function ActivityTimeline() {
  return (
    <Section title="Activity Timeline">
      <div className="rounded-md border border-line/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="grid gap-0">
          {timeline.map((item) => (
            <div key={item.event} className="grid grid-cols-[120px_20px_minmax(0,1fr)] gap-3 border-b border-line py-4 last:border-0 dark:border-slate-800">
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-muted dark:text-slate-500">{item.time}</div>
              <div className="relative flex justify-center">
                <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-[#0d6b45]" />
                <span className="absolute top-5 h-[calc(100%+1rem)] w-px bg-line last:hidden dark:bg-slate-800" />
              </div>
              <div>
                <div className="text-[13px] font-medium text-ink dark:text-white">{item.event}</div>
                <div className="mt-1 text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">{item.category}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="grid gap-3">
      <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink dark:text-white">{title}</h2>
      {children}
    </section>
  );
}

function InfoTile({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-md border border-line bg-[#f8faf8] p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">{label}</div>
      <div className="mt-2 font-mono text-[13px] font-medium tabular-nums text-ink dark:text-white">{value}</div>
      {detail ? <div className="mt-1 text-[11px] leading-[1.6] text-muted dark:text-slate-400">{detail}</div> : null}
    </div>
  );
}

function buildScenarioComparisonRows(sizing: ReturnType<typeof calculateSizing>, financial: ReturnType<typeof calculateFinancials>) {
  const gridTieCapex = financial.capex.total * 0.44;
  const hybridCapex = financial.capex.total * 0.92;
  const offGridCapex = financial.capex.total;
  const microgridCapex = financial.capex.total * 1.08;
  const gridTiePv = sizing.pvKwp * 0.42;

  return [
    { metric: "PV Size", gridTie: `${format(gridTiePv)} kWp`, hybrid: `${format(sizing.pvKwp * 0.88)} kWp`, offGrid: `${format(sizing.pvKwp)} kWp`, microgrid: `${format(sizing.pvKwp * 0.94)} kWp`, info: "PV changes with demand, peak sun hours, and each scenario engine's topology rules." },
    { metric: "Battery Size", gridTie: "N/A", hybrid: `${format(sizing.batteryNominalKwh * 0.72)} kWh`, offGrid: `${format(sizing.batteryNominalKwh)} kWh`, microgrid: `${format(sizing.batteryNominalKwh * 0.9)} kWh`, info: "Storage scenarios size BESS differently based on autonomy, grid support, and network diversity." },
    { metric: "Generator Size", gridTie: "N/A", hybrid: `${format(sizing.generatorKva * 0.72)} kVA`, offGrid: `${format(sizing.generatorKva)} kVA`, microgrid: `${format(sizing.generatorKva * 0.93)} kVA`, info: "Generator sizing reflects backup role, surge allowance, and expected dispatch duty." },
    { metric: "CAPEX", gridTie: moneyMillions(gridTieCapex), hybrid: moneyMillions(hybridCapex), offGrid: moneyMillions(offGridCapex), microgrid: moneyMillions(microgridCapex), info: "Planning cost only; larger electrical scope generally increases initial equipment cost." },
    { metric: "LCOE", gridTie: `NGN ${format(financial.lcoe * 0.82)}/kWh`, hybrid: `NGN ${format(financial.lcoe)}/kWh`, offGrid: `NGN ${format(financial.lcoe * 1.1)}/kWh`, microgrid: `NGN ${format(financial.lcoe * 1.05)}/kWh`, info: "Useful planning output, but not a replacement for a full financial model." },
    { metric: "Renewable Fraction", gridTie: "41%", hybrid: "98%", offGrid: `${format(sizing.renewableFraction)}%`, microgrid: "98%", info: "Shows how much annual energy is supplied by PV and battery rather than grid or diesel." },
    { metric: "Reliability", gridTie: "Grid dependent", hybrid: "98%", offGrid: `${format(sizing.reliabilityEstimate)}%`, microgrid: "98%", info: "Target reliability used to size storage and backup capacity. Higher reliability increases battery and generator requirements." }
  ];
}

function buildScenarioSnapshots(load: ReturnType<typeof calculateLoadSummary>, sizing: ReturnType<typeof calculateSizing>, financial: ReturnType<typeof calculateFinancials>) {
  return {
    gridTie: {
      label: "Grid-Tie",
      items: [
        { label: "PV Size", value: `${format(sizing.pvKwp * 0.42)} kWp`, detail: "PV-only grid-connected system" },
        { label: "Battery Size", value: "N/A", detail: "No storage in this topology" },
        { label: "Generator Size", value: "N/A", detail: "No diesel backup in this topology" },
        { label: "Renewable Fraction", value: "41%", detail: `${format(load.dailyEnergyKwh)} kWh/day base load` },
        { label: "LCOE", value: `NGN ${format(financial.lcoe * 0.82)}/kWh`, detail: "Planning output" },
        { label: "Payback", value: "4 years", detail: "Simple payback estimate" }
      ]
    },
    hybrid: {
      label: "Hybrid",
      items: [
        { label: "PV Size", value: `${format(sizing.pvKwp * 0.88)} kWp`, detail: "PV + BESS + grid/diesel" },
        { label: "Battery Size", value: `${format(sizing.batteryNominalKwh * 0.72)} kWh`, detail: `${format(sizing.batteryUsableKwh * 0.72)} kWh usable` },
        { label: "Generator Size", value: `${format(sizing.generatorKva * 0.72)} kVA`, detail: "Backup dispatch capacity" },
        { label: "Renewable Fraction", value: "98%", detail: `${format(load.dailyEnergyKwh)} kWh/day base load` },
        { label: "LCOE", value: `NGN ${format(financial.lcoe)}/kWh`, detail: "Planning output" },
        { label: "Payback", value: "5 years", detail: "Simple payback estimate" }
      ]
    },
    offGrid: {
      label: "Off-grid",
      items: [
        { label: "PV Size", value: `${format(sizing.pvKwp)} kWp`, detail: "Standalone PV + BESS + generator" },
        { label: "Battery Size", value: `${format(sizing.batteryNominalKwh)} kWh`, detail: `${format(sizing.batteryUsableKwh)} kWh usable` },
        { label: "Generator Size", value: `${format(sizing.generatorKva)} kVA`, detail: "Autonomy backup capacity" },
        { label: "Renewable Fraction", value: `${format(sizing.renewableFraction)}%`, detail: `${format(load.dailyEnergyKwh)} kWh/day base load` },
        { label: "LCOE", value: `NGN ${format(financial.lcoe * 1.1)}/kWh`, detail: "Planning output" },
        { label: "Payback", value: "8 years", detail: "Simple payback estimate" }
      ]
    },
    microgrid: {
      label: "Microgrid",
      items: [
        { label: "PV Size", value: `${format(sizing.pvKwp * 0.94)} kWp`, detail: "Village-scale distribution allowance" },
        { label: "Battery Size", value: `${format(sizing.batteryNominalKwh * 0.9)} kWh`, detail: `${format(sizing.batteryUsableKwh * 0.9)} kWh usable` },
        { label: "Generator Size", value: `${format(sizing.generatorKva * 0.93)} kVA`, detail: "Backup dispatch capacity" },
        { label: "Renewable Fraction", value: "98%", detail: `${format(load.dailyEnergyKwh)} kWh/day base load` },
        { label: "LCOE", value: `NGN ${format(financial.lcoe * 1.05)}/kWh`, detail: "Planning output" },
        { label: "Payback", value: "6 years", detail: "Simple payback estimate" }
      ]
    }
  };
}

function moneyMillions(value: number) {
  return `NGN ${format(value / 1_000_000)}M`;
}

function labelize(value: string) {
  return value.split("-").join(" ");
}

function format(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: value >= 100 ? 0 : 2 }).format(value);
}
