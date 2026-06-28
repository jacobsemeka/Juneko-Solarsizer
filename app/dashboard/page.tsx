"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const projectTypes = [
  {
    title: "Grid-Tie",
    description: "PV-only systems for self-consumption and bill reduction.",
    features: ["Self-consumption", "Zero Export", "ROI Analysis", "Utility Savings"],
    action: "Create Grid-Tie Project",
    href: "/scenarios/grid-tie"
  },
  {
    title: "Hybrid",
    description: "PV + Battery + Grid + Optional Generator.",
    features: ["Backup Power", "Peak Shaving", "Diesel Reduction", "Battery Optimization"],
    action: "Create Hybrid Project",
    href: "/scenarios/hybrid"
  },
  {
    title: "Off-Grid",
    description: "PV + Battery + Optional Generator.",
    features: ["Remote Electrification", "Telecom Sites", "Farms", "Rural Power"],
    action: "Create Off-Grid Project",
    href: "/scenarios/off-grid"
  },
  {
    title: "Microgrid",
    description: "Community and village electrification.",
    features: ["Rural Mini-Grids", "Industrial Estates", "Campuses", "Villages"],
    action: "Create Microgrid Project",
    href: "/scenarios/microgrid"
  },
  {
    title: "Water Pumping",
    description: "PV-powered water pumping for boreholes, irrigation and storage tanks.",
    features: ["Daily Water Demand", "Pump Head", "Tank Storage", "PV Pump Sizing"],
    action: "Create Water Pumping Project",
    href: "/scenarios/water-pumping"
  },
  {
    title: "Streetlighting",
    description: "Standalone solar streetlights for roads, estates and campuses.",
    features: ["Lighting Layout", "Night Autonomy", "Battery Sizing", "Pole BOM"],
    action: "Create Streetlighting Project",
    href: "/scenarios/streetlighting"
  }
];

const recentProjects = [
  { name: "Kano Industrial Hybrid System", scenario: "Hybrid", location: "Kano", status: "In progress", modified: "2 hours ago", href: "/scenarios/hybrid" },
  { name: "Lekki Estate Grid-Tie", scenario: "Grid-Tie", location: "Lagos", status: "Draft", modified: "Yesterday", href: "/scenarios/grid-tie" },
  { name: "Kaduna Cold Room Backup", scenario: "Hybrid", location: "Kaduna", status: "Review", modified: "2 days ago", href: "/scenarios/hybrid" },
  { name: "Kura Village Microgrid", scenario: "Microgrid", location: "Kano", status: "In progress", modified: "4 days ago", href: "/scenarios/microgrid" },
  { name: "Benue Farm Off-Grid", scenario: "Off-Grid", location: "Benue", status: "Completed", modified: "Last week", href: "/scenarios/off-grid" },
  { name: "Katsina Borehole Solar Pump", scenario: "Water Pumping", location: "Katsina", status: "Draft", modified: "Last week", href: "/scenarios/water-pumping" },
  { name: "Abuja Estate Streetlights", scenario: "Streetlighting", location: "Abuja", status: "Draft", modified: "2 weeks ago", href: "/scenarios/streetlighting" }
];

const templates = [
  { title: "Factory Hybrid", scenario: "Hybrid", detail: "Typical Load: 500 kWh/day", system: "100 kWp PV / 200 kWh Battery" },
  { title: "Telecom Tower", scenario: "Off-Grid", detail: "Typical Load: 24-hour operation", system: "15 kWp PV / 40 kWh Battery" },
  { title: "Hospital Hybrid", scenario: "Hybrid", detail: "Critical Loads", system: "48-hour autonomy" },
  { title: "Cold Room System", scenario: "Hybrid", detail: "High daytime consumption", system: "PV-led cooling profile" },
  { title: "Estate Mini-grid", scenario: "Microgrid", detail: "50 Homes", system: "Shared distribution network" },
  { title: "School Electrification", scenario: "Off-Grid", detail: "Daytime academic loads", system: "PV-first reliability design" },
  { title: "Borehole Pumping", scenario: "Water Pumping", detail: "40 m3/day water demand", system: "PV pump with elevated storage" },
  { title: "Estate Streetlights", scenario: "Streetlighting", detail: "120 autonomous poles", system: "60 W LED / 2-night autonomy" }
];

const marketData = [
  { label: "Diesel Price", value: "NGN 1,450/L" },
  { label: "FX Rate", value: "NGN 1,620/USD" },
  { label: "Inflation", value: "31.7%" },
  { label: "Solar Irradiation", value: "5.5 kWh/m2/day" },
  { label: "Band A Tariff", value: "NGN 225/kWh" },
  { label: "Mini-grid Tariff", value: "NGN 360/kWh" },
  { label: "Interest Rate", value: "26.25%" }
];

const aiPrompts = [
  "Design a factory hybrid system",
  "Size a village microgrid",
  "Compare battery technologies"
];

type DashboardSectionId =
  | "welcome"
  | "new-project"
  | "continue"
  | "recent"
  | "templates"
  | "market"
  | "assistant";

const dashboardSections = [
  { id: "welcome", label: "Workspace" },
  { id: "new-project", label: "New Project" },
  { id: "continue", label: "Continue Working" },
  { id: "recent", label: "Recent Projects" },
  { id: "templates", label: "Templates" },
  { id: "market", label: "Market Inputs" },
  { id: "assistant", label: "AI Assistant" }
] satisfies Array<{ id: DashboardSectionId; label: string }>;

export default function DashboardPage() {
  const [activeSection, setActiveSection] = useState<DashboardSectionId>("welcome");

  return (
    <div className="grid gap-5 text-ink dark:text-slate-100">
      <section className="rounded-md border border-line/90 bg-white p-5 shadow-panel dark:border-slate-800 dark:bg-slate-950">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
          <div>
            <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">Dashboard</div>
            <h1 className="mt-2 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Project launchpad</h1>
            <p className="mt-2 max-w-3xl text-[13px] leading-[1.6] text-muted dark:text-slate-400">
              Start new sizing work, continue active projects, open templates and review Nigeria-specific assumptions from one workspace.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <WorkspaceCount label="Active Projects" value="12" />
            <WorkspaceCount label="Draft Projects" value="4" />
            <WorkspaceCount label="Completed" value="36" />
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="rounded-md border border-line bg-white p-3 shadow-sm lg:sticky lg:top-4 lg:self-start dark:border-slate-800 dark:bg-slate-950">
          <div className="px-2 py-2 text-[10px] font-medium uppercase tracking-[0.08em] text-muted dark:text-slate-500">Dashboard Sections</div>
          <div className="grid gap-1">
            {dashboardSections.map((section) => (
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
          {activeSection === "welcome" ? <WelcomeSection /> : null}
          {activeSection === "new-project" ? <NewProjectSection /> : null}
          {activeSection === "continue" ? <ContinueWorkingSection /> : null}
          {activeSection === "recent" ? <RecentProjectsSection /> : null}
          {activeSection === "templates" ? <TemplatesSection /> : null}
          {activeSection === "market" ? <MarketSection /> : null}
          {activeSection === "assistant" ? <AssistantPanelSection /> : null}
        </div>
      </section>
    </div>
  );
}

function WelcomeSection() {
  const [importedProject, setImportedProject] = useState("");

  return (
    <section className="rounded-md border border-line/90 bg-white p-6 shadow-panel dark:border-slate-800 dark:bg-slate-950">
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <div>
          <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">Project Workspace</div>
          <h1 className="mt-2 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Welcome back, Emeka</h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-[1.6] text-muted dark:text-slate-400">Continue designing and optimizing renewable energy systems.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/projects" className="rounded-md border border-[#0d6b45] bg-[#0d6b45] px-4 py-2 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095b39]">+ New Project</Link>
            <label className="cursor-pointer rounded-md border border-line bg-white px-4 py-2 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
              Import Project
              <input
                type="file"
                className="sr-only"
                accept=".json,.csv,.xlsx"
                onChange={(event) => setImportedProject(event.target.files?.[0]?.name ?? "")}
              />
            </label>
          </div>
          {importedProject ? <p className="mt-3 text-[11px] leading-[1.6] text-muted dark:text-slate-400">Selected import: {importedProject}</p> : null}
        </div>
        <div className="grid grid-cols-3 gap-3">
          <WorkspaceCount label="Active Projects" value="12" />
          <WorkspaceCount label="Draft Projects" value="4" />
          <WorkspaceCount label="Completed Projects" value="36" />
        </div>
      </div>
    </section>
  );
}

function NewProjectSection() {
  return (
    <DashboardSection title="New Project" description="Start with the system topology. Each project type opens the correct sizing workflow and assumptions.">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {projectTypes.map((item) => (
          <Link key={item.title} href={item.href} className="group grid min-h-[270px] rounded-md border border-line/90 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#0d6b45] hover:shadow-panel dark:border-slate-800 dark:bg-slate-950 dark:hover:border-emerald-400">
            <div>
              <h3 className="text-[12px] font-medium leading-[1.2] text-ink dark:text-white">{item.title}</h3>
              <p className="mt-2 text-[13px] leading-[1.6] text-muted dark:text-slate-400">{item.description}</p>
              <ul className="mt-5 list-disc space-y-2 pl-4 marker:text-[#0d6b45]">
                {item.features.map((feature) => (
                  <li key={feature} className="text-[13px] leading-[1.6] text-muted dark:text-slate-400">
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6 self-end rounded-md border border-line bg-[#f8faf8] px-3 py-2.5 text-center text-[13px] font-medium text-ink transition group-hover:border-[#0d6b45] group-hover:bg-[#eef7f1] group-hover:text-[#0d6b45] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:group-hover:border-emerald-300 dark:group-hover:text-emerald-300">{item.action}</div>
          </Link>
        ))}
      </div>
    </DashboardSection>
  );
}

function ContinueWorkingSection() {
  return (
    <DashboardSection title="Continue Working">
      <div className="grid gap-5 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 xl:grid-cols-[1fr_240px]">
        <div>
          <h3 className="text-[12px] font-medium leading-[1.2] text-ink dark:text-white">Kano Industrial Hybrid System</h3>
          <div className="mt-4 grid gap-3 text-[13px] md:grid-cols-3">
            <InfoCell label="Project Type" value="Hybrid" />
            <InfoCell label="Progress" value="72%" />
            <InfoCell label="Last Modified" value="2 hours ago" />
          </div>
          <div className="mt-4 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full w-[72%] rounded-full bg-[#0d6b45] dark:bg-emerald-400" />
          </div>
        </div>
        <div className="flex flex-wrap content-end gap-2 xl:justify-end">
          <Link href="/scenarios/hybrid" className="rounded-md border border-[#0d6b45] bg-[#0d6b45] px-4 py-2 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#095b39]">Resume Project</Link>
        </div>
      </div>
    </DashboardSection>
  );
}

function RecentProjectsSection() {
  const [query, setQuery] = useState("");
  const [scenario, setScenario] = useState("All scenarios");

  const filteredProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return recentProjects.filter((project) => {
      const matchesScenario = scenario === "All scenarios" || project.scenario === scenario;
      const matchesQuery = normalizedQuery.length === 0 || [project.name, project.scenario, project.location, project.status].some((value) => value.toLowerCase().includes(normalizedQuery));
      return matchesScenario && matchesQuery;
    });
  }, [query, scenario]);

  return (
    <DashboardSection title="Recent Projects">
      <div className="rounded-md border border-line/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects" className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] outline-none transition focus:border-[#0d6b45] focus:bg-white dark:border-slate-700 dark:bg-slate-900" />
          <select value={scenario} onChange={(event) => setScenario(event.target.value)} className="h-9 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] dark:border-slate-700 dark:bg-slate-900">
            <option>All scenarios</option>
            <option>Grid-Tie</option>
            <option>Hybrid</option>
            <option>Off-Grid</option>
            <option>Microgrid</option>
            <option>Water Pumping</option>
            <option>Streetlighting</option>
          </select>
        </div>
        <div className="overflow-auto">
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <thead className="border-y border-line bg-[#f7f9f7] uppercase text-muted dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <tr>{["Project", "Scenario", "Location", "Status", "Last Modified", "Action"].map((head) => <th key={head} className="px-3 py-2 font-medium">{head}</th>)}</tr>
            </thead>
            <tbody>
              {filteredProjects.map((project) => (
                <tr key={project.name} className="border-b border-line transition hover:bg-[#f8faf8] last:border-0 dark:border-slate-800 dark:hover:bg-slate-900">
                  <td className="px-3 py-3 font-medium">{project.name}</td>
                  <td className="px-3 py-2">{project.scenario}</td>
                  <td className="px-3 py-2">{project.location}</td>
                  <td className="px-3 py-2"><span className="rounded border border-line bg-slate-50 px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900">{project.status}</span></td>
                  <td className="px-3 py-2 text-muted dark:text-slate-400">{project.modified}</td>
                  <td className="px-3 py-2">
                    <Link href={project.href} className="text-[13px] font-medium text-[#0d6b45] dark:text-emerald-300">Open</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px] leading-[1.6] text-muted dark:text-slate-400">
          <span>Showing {filteredProjects.length} of {recentProjects.length} projects</span>
          <div className="flex gap-2"><button className="rounded border border-line px-2 py-1 dark:border-slate-700">Previous</button><button className="rounded border border-line px-2 py-1 dark:border-slate-700">Next</button></div>
        </div>
      </div>
    </DashboardSection>
  );
}

function TemplatesSection() {
  const scenarioHref = (scenario: string) => {
    if (scenario === "Grid-Tie") return "/scenarios/grid-tie";
    if (scenario === "Off-Grid") return "/scenarios/off-grid";
    if (scenario === "Microgrid") return "/scenarios/microgrid";
    if (scenario === "Water Pumping") return "/scenarios/water-pumping";
    if (scenario === "Streetlighting") return "/scenarios/streetlighting";
    return "/scenarios/hybrid";
  };

  return (
    <DashboardSection title="Project Templates">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {templates.map((template) => (
          <div key={template.title} className="rounded-md border border-line/90 bg-white p-4 shadow-sm transition hover:border-[#b9c8bd] hover:shadow-md dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[12px] font-medium leading-[1.2] text-ink dark:text-white">{template.title}</h3>
              <span className="rounded border border-line bg-[#f7f9f7] px-2 py-1 text-[11px] font-medium text-muted dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">{template.scenario}</span>
            </div>
            <p className="mt-2 text-[13px] leading-[1.6] text-muted dark:text-slate-400">{template.detail}</p>
            <p className="mt-1 text-[11px] leading-[1.6] text-muted dark:text-slate-500">{template.system}</p>
            <Link href={scenarioHref(template.scenario)} className="mt-4 inline-flex rounded-md border border-line bg-[#f8faf8] px-3 py-2 text-[13px] font-medium text-ink transition hover:border-[#0d6b45] hover:bg-[#eef7f1] hover:text-[#0d6b45] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:text-emerald-300">
              Use Template
            </Link>
          </div>
        ))}
      </div>
    </DashboardSection>
  );
}

function MarketSection() {
  return (
    <DashboardSection title="Nigeria Sizing Assumptions">
      <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-7">
        {marketData.map((item) => (
          <div key={item.label} className="rounded-md border border-line/90 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">{item.label}</div>
            <div className="mt-2 font-mono text-[13px] font-medium tabular-nums text-ink dark:text-white">{item.value}</div>
          </div>
        ))}
      </div>
    </DashboardSection>
  );
}

function AssistantPanelSection() {
  return (
    <DashboardSection title="AI Assistant Panel">
      <div className="rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">Future</div>
            <p className="mt-2 max-w-2xl text-[13px] leading-[1.6] text-muted dark:text-slate-400">Future design assistant for project setup and sizing guidance.</p>
            <h3 className="mt-4 text-[12px] font-medium leading-[1.2] text-ink dark:text-white">What would you like to design today?</h3>
          </div>
          <span className="w-fit rounded border border-line bg-[#f7f9f7] px-3 py-2 text-[11px] font-medium text-muted dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">Coming soon</span>
        </div>
        <div className="mt-4 grid gap-2 md:grid-cols-3">
          {aiPrompts.map((prompt) => (
            <button key={prompt} disabled className="cursor-not-allowed rounded-md border border-line bg-[#f7f9f7] p-3 text-left text-[13px] font-medium text-muted dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </DashboardSection>
  );
}

function DashboardSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3">
      <div>
        <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink dark:text-white">{title}</h2>
        {description ? <p className="mt-1 max-w-3xl text-[13px] leading-[1.6] text-muted dark:text-slate-400">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

function WorkspaceCount({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line bg-[#f8faf8] p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">{label}</div>
      <div data-kpi="true" className="mt-2 text-[26px] font-medium leading-[1.2] tabular-nums text-ink dark:text-white">{value}</div>
    </div>
  );
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line bg-[#f8faf8] p-3 dark:border-slate-800 dark:bg-slate-900">
      <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">{label}</div>
      <div className="mt-1 font-mono text-[13px] font-medium tabular-nums text-ink dark:text-white">{value}</div>
    </div>
  );
}
