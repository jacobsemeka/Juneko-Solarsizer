import { InputCard } from "@/components/InputCard";
import { MetricCard } from "@/components/MetricCard";
import { formatMoney } from "@/lib/formatters";
import { sampleProject } from "@/lib/sampleProject";
import { solarResourceNigeria, states } from "@/lib/solarResourceNigeria";

export default function ProjectSetupPage() {
  const setup = sampleProject.setup;
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <InputCard title="Project Setup">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Project name" value={setup.name} />
          <Field label="State" value={setup.state} />
          <Field label="City/community" value={setup.community} />
          <Field label="Latitude / longitude" value={`${setup.latitude}, ${setup.longitude}`} />
          <Field label="Project type" value={setup.projectType} />
          <Field label="Grid availability" value={setup.gridAvailability} />
          <Field label="Target reliability" value={`${setup.targetReliability}%`} />
          <Field label="Currency / exchange rate" value={`${setup.currency}, ${formatMoney(setup.exchangeRate)}/USD`} />
        </div>
      </InputCard>
      <div className="grid gap-4">
        <MetricCard label="Peak sun hours" value={`${solarResourceNigeria[setup.state]} h/day`} detail="Manual override will be enabled in the editable workflow." tone="green" />
        <MetricCard label="States covered" value={`${states.length}`} detail="All 36 states plus FCT." />
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <label className="grid gap-2 text-sm font-bold text-ink">
      {label}
      <input className="rounded-lg border border-line px-3 py-2 font-medium text-muted" readOnly value={value} />
    </label>
  );
}
