import { MetricCard } from "@/components/MetricCard";
import { WarningBadge } from "@/components/WarningBadge";
import { calculateLoadSummary, calculateSizing, engineeringWarnings } from "@/lib/engines/sizingEngine";
import { sampleProject } from "@/lib/sampleProject";

export default function SystemSizingPage() {
  const load = calculateLoadSummary(sampleProject.loads);
  const sizing = calculateSizing(sampleProject, load);
  const warnings = engineeringWarnings(sampleProject, load, sizing);
  return (
    <div className="grid gap-5">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="PV array" value={`${sizing.pvKwp} kWp`} detail={`${sizing.pvAnnualGenerationKwh.toLocaleString("en-NG")} kWh/year`} tone="green" />
        <MetricCard label="Battery nominal" value={`${sizing.batteryNominalKwh} kWh`} detail={`${sizing.batteryUsableKwh} kWh usable`} />
        <MetricCard label="Inverter" value={`${sizing.inverterKw} kW`} detail={`${sampleProject.technical.inverterSafetyFactor}x safety factor`} />
        <MetricCard label="Diesel generator" value={`${sizing.generatorKva} kVA`} detail="Critical-load backup basis" tone="gold" />
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Renewable fraction" value={`${sizing.renewableFraction}%`} />
        <MetricCard label="Diesel runtime" value={`${sizing.dieselRuntimeHoursPerYear} h/year`} />
        <MetricCard label="Reliability estimate" value={`${sizing.reliabilityEstimate}%`} />
      </section>
      <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
        <h2 className="text-lg font-extrabold">Sizing Formula Outputs</h2>
        <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
          <Formula label="PV_kWp" value="daily_energy / (peak_sun_hours x performance_ratio)" />
          <Formula label="Battery usable" value="night_load + autonomy_hours x average_hourly_load" />
          <Formula label="Battery nominal" value="battery_usable / depth_of_discharge" />
          <Formula label="Generator kVA" value="critical_peak_load / power_factor" />
        </div>
      </section>
      <section className="grid gap-2">{warnings.map((warning) => <WarningBadge key={warning.message} warning={warning} />)}</section>
    </div>
  );
}

function Formula({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg bg-slate-50 p-3"><strong>{label}</strong><div className="mt-1 text-muted">{value}</div></div>;
}
