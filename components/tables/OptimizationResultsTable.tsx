import type { OptimizationCandidate } from "@/lib/engines/optimizationEngine";

const formatNumber = (value: number) => Math.round(value).toLocaleString("en-NG");
const money = (value: number) => `NGN ${formatNumber(value)}`;

export function OptimizationResultsTable({ data }: { data: OptimizationCandidate[] }) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-lg font-extrabold">Optimization Results</h2>
          <p className="mt-1 text-sm text-muted">Top ranked PV, battery and generator combinations by balanced score.</p>
        </div>
        <span className="rounded-full bg-juneko-green/10 px-3 py-1 text-xs font-extrabold uppercase text-juneko-green">{data.length} candidates tested</span>
      </div>
      <div className="mt-4 overflow-auto">
        <table className="w-full min-w-[1120px] text-left text-sm">
          <thead className="border-y border-line bg-slate-50 text-xs uppercase text-muted">
            <tr>
              {["Rank", "PV", "Battery", "Generator", "CAPEX", "LCOE", "NPV", "IRR", "Diesel", "Renewable", "Reliability", "Flags"].map((head) => (
                <th key={head} className="px-3 py-3 font-extrabold">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.slice(0, 10).map((candidate) => (
              <tr key={`${candidate.pvMultiplier}-${candidate.batteryMultiplier}-${candidate.generatorMultiplier}`} className="border-b border-line last:border-0">
                <td className="px-3 py-3 font-black">#{candidate.rank}</td>
                <td className="px-3 py-3">{candidate.sizing.pvKwp} kWp</td>
                <td className="px-3 py-3">{candidate.sizing.batteryNominalKwh} kWh</td>
                <td className="px-3 py-3">{candidate.sizing.generatorKva} kVA</td>
                <td className="px-3 py-3">{money(candidate.capex)}</td>
                <td className="px-3 py-3">{money(candidate.lcoe)}/kWh</td>
                <td className="px-3 py-3">{money(candidate.npv)}</td>
                <td className="px-3 py-3">{candidate.irr}%</td>
                <td className="px-3 py-3">{formatNumber(candidate.dieselLitres)} L/yr</td>
                <td className="px-3 py-3">{candidate.renewableFraction}%</td>
                <td className="px-3 py-3">{candidate.reliability}%</td>
                <td className="px-3 py-3">{candidate.constraintViolations.length || "OK"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
