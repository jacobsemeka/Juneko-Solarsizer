import Link from "next/link";

type ScenarioRow = {
  name: string;
  href: string;
  topology: string;
  sizingDriver: string;
  pv: string;
  battery: string;
  generator: string;
  inverter: string;
  renewable: string;
  reliability: string;
};

export function ScenarioComparisonTable({ rows }: { rows: ScenarioRow[] }) {
  return (
    <section className="border border-line bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Scenario Engine Output Preview</h2>
          <p className="mt-1 text-xs text-muted">This is not a ranking. It shows how the same demo base load sizes differently when each electrical topology applies its own rules.</p>
        </div>
        <span className="border border-line bg-slate-50 px-2 py-1 text-xs font-semibold uppercase text-muted">Not ranked</span>
      </div>
      <div className="mt-3 grid gap-2 border border-line bg-[#f8f9f8] p-3 text-xs leading-5 text-muted md:grid-cols-3">
        <div><strong className="text-ink">1. Shared input:</strong> the same load profile, reliability target and site assumptions feed every row.</div>
        <div><strong className="text-ink">2. Engine rule:</strong> each scenario changes topology assumptions such as grid availability, storage autonomy, export and network losses.</div>
        <div><strong className="text-ink">3. Output:</strong> equipment sizes are a first-pass sizing result to open and refine inside the scenario page.</div>
      </div>
      <div className="mt-3 overflow-auto">
        <table className="w-full min-w-[1120px] text-left text-sm">
          <thead className="border-y border-line bg-slate-50 text-xs uppercase text-muted">
            <tr>
              {["Engine", "Topology", "Engine assumption", "PV", "BESS", "Inverter", "Generator", "Renewable", "Reliability", ""].map((head) => (
                <th key={head} className="px-3 py-2 font-semibold">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name} className="border-b border-line last:border-0">
                <td className="px-3 py-2 font-semibold text-ink">{row.name}</td>
                <td className="px-3 py-2">{row.topology}</td>
                <td className="max-w-[260px] px-3 py-2 text-muted">{row.sizingDriver}</td>
                <td className="px-3 py-2">{row.pv}</td>
                <td className="px-3 py-2">{row.battery}</td>
                <td className="px-3 py-2">{row.inverter}</td>
                <td className="px-3 py-2">{row.generator}</td>
                <td className="px-3 py-2">{row.renewable}</td>
                <td className="px-3 py-2">{row.reliability}</td>
                <td className="px-3 py-2 text-right">
                  <Link href={row.href} className="border border-line bg-white px-2 py-1 text-xs font-medium text-ink hover:border-[#1f6f4a] hover:text-[#1f6f4a]">
                    Open
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
