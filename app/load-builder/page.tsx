import { ApplianceLoadBuilder } from "@/components/scenarios/ApplianceLoadBuilder";

export default function LoadBuilderPage() {
  return (
    <div className="grid gap-5">
      <section className="rounded-md border border-line bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">Engineering Tool</div>
        <h1 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Appliance load builder</h1>
        <p className="mt-2 max-w-4xl text-[13px] leading-[1.6] text-muted dark:text-slate-400">
          Build appliance, productive-use and critical-load assumptions. Active mode allows the schedule to be used as a sizing source; inactive mode keeps it as a review worksheet.
        </p>
      </section>
      <ApplianceLoadBuilder
        title="Appliance and productive load schedule"
        inactiveNote="Inactive. This standalone load schedule is locked for review and will not be used as a sizing source."
      />
    </div>
  );
}
