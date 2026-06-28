const workflows = {
  "grid-tie": ["Setup", "Consumption", "PV Sizing", "Financials", "BOM", "Report"],
  hybrid: ["Setup", "Load", "Dispatch", "Sizing", "Financials", "BOM", "Report"],
  "off-grid": ["Setup", "Load", "Autonomy", "Sizing", "Generator", "BOM", "Report"],
  microgrid: ["Setup", "Community Load", "Sizing", "Optimization", "BOM", "Financials", "Report"],
  "water-pumping": ["Setup", "Hydraulics", "Pump Sizing", "PV Sizing", "Storage", "BOM", "Report"],
  streetlighting: ["Setup", "Lighting Load", "Autonomy", "PV Sizing", "Battery", "BOM", "Report"]
};

export function ScenarioWorkflowNav({ scenario }: { scenario: keyof typeof workflows }) {
  return (
    <nav className="border border-line bg-white p-2 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-3 px-1">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Scenario workflow</div>
          <div className="text-xs text-muted">Inputs, simulation, finance, reporting</div>
        </div>
        <span className="hidden border border-line bg-slate-50 px-2 py-1 text-[11px] font-semibold uppercase text-muted md:inline-flex">Workbench</span>
      </div>
      <div className="flex gap-2 overflow-x-auto">
        {workflows[scenario].map((step, index) => (
          <a
            key={step}
            href={`#${step.toLowerCase().replaceAll(" ", "-")}`}
            className="whitespace-nowrap border border-line bg-slate-50 px-3 py-1.5 text-xs font-semibold uppercase text-muted transition hover:border-juneko-green/30 hover:text-juneko-green"
          >
            {index + 1}. {step}
          </a>
        ))}
      </div>
    </nav>
  );
}
