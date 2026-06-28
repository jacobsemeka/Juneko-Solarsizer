"use client";

import { useEffect, useState } from "react";
import { calculateLoadSummary } from "@/lib/engines/loadEngine";
import type { LoadInput, LoadSummary } from "@/lib/types";

const formatNumber = (value: number) => Number(value.toFixed(value >= 100 ? 0 : 2)).toLocaleString("en-NG");

export type ApplianceLoadBuilderPayload = {
  loads: LoadInput[];
  summary: LoadSummary;
};

const sampleApplianceLoads: LoadInput[] = [
  appliance("lights", "Lights", 180, 1, 7, 45, false, 1),
  appliance("fans", "Fans", 75, 4, 8, 45, false, 1),
  appliance("fridge-freezer", "Fridge/freezer", 180, 1, 12, 50, true, 1.8),
  appliance("tv-decoder", "TV + decoder", 150, 1, 5, 25, false, 1),
  appliance("ac-pump", "AC or pump", 1200, 1, 3, 80, false, 2.8)
];

export function defaultApplianceLoads() {
  return sampleApplianceLoads.map((load) => ({ ...load }));
}

export function ApplianceLoadBuilder({
  title = "Load Builder",
  initialLoads = defaultApplianceLoads(),
  onApply,
  onChange,
  applyLabel = "Apply to scenario",
  defaultActive = true,
  active: controlledActive,
  onActiveChange,
  showActiveToggle = true,
  activeNote = "Active. Builder totals are the current sizing source.",
  inactiveNote = "Inactive. Manual scenario load inputs remain the sizing source."
}: {
  title?: string;
  initialLoads?: LoadInput[];
  onApply?: (payload: ApplianceLoadBuilderPayload) => void;
  onChange?: (payload: ApplianceLoadBuilderPayload) => void;
  applyLabel?: string;
  defaultActive?: boolean;
  active?: boolean;
  onActiveChange?: (active: boolean) => void;
  showActiveToggle?: boolean;
  activeNote?: string;
  inactiveNote?: string;
}) {
  const [internalActive, setInternalActive] = useState(defaultActive);
  const [loads, setLoads] = useState<LoadInput[]>(initialLoads);
  const active = controlledActive ?? internalActive;
  const summary = calculateLoadSummary(loads);

  useEffect(() => {
    onChange?.({ loads, summary });
  }, [loads]);

  function setActive(nextActive: boolean) {
    if (controlledActive === undefined) {
      setInternalActive(nextActive);
    }
    onActiveChange?.(nextActive);
  }

  function updateLoad(id: string, patch: Partial<LoadInput>) {
    setLoads((current) => current.map((load) => load.id === id ? { ...load, ...patch } : load));
  }

  function addLoad() {
    const nextIndex = loads.length + 1;
    setLoads((current) => [
      ...current,
      appliance(`custom-${Date.now()}`, `Load ${nextIndex}`, 100, 1, 4, 50, false, 1)
    ]);
  }

  function removeLoad(id: string) {
    setLoads((current) => current.filter((load) => load.id !== id));
  }

  return (
    <section className="grid gap-4 rounded-md border border-line bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">Load Builder</div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h3 className="text-[18px] font-medium leading-[1.2] text-ink dark:text-white">{title}</h3>
            <span className={`rounded-full border px-2 py-1 text-[11px] font-medium uppercase tracking-[0.06em] ${
              active
                ? "border-emerald-200 bg-emerald-50 text-[#0d6b45]"
                : "border-amber-200 bg-amber-50 text-amber-700"
            }`}>
              {active ? "Active sizing source" : "Inactive worksheet"}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {showActiveToggle ? (
            <button
              type="button"
              onClick={() => setActive(!active)}
              className={`rounded-md border px-3 py-2 text-[13px] font-medium ${
                active
                  ? "border-[#0d6b45] bg-[#0d6b45] text-white"
                  : "border-line bg-white text-ink dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              }`}
            >
              {active ? "Set inactive" : "Set active"}
            </button>
          ) : null}
          <button type="button" onClick={addLoad} disabled={!active} className="rounded-md border border-[#0d6b45] bg-[#0d6b45] px-3 py-2 text-[13px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-40">Add load</button>
          <button type="button" onClick={() => setLoads(defaultApplianceLoads())} disabled={!active} className="rounded-md border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">Reset sample</button>
          {onApply ? (
            <button type="button" onClick={() => onApply({ loads, summary })} disabled={!active} className="rounded-md border border-line bg-[#f8faf8] px-3 py-2 text-[13px] font-medium text-ink disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">{applyLabel}</button>
          ) : null}
        </div>
      </div>

      <div className={`rounded-md border px-3 py-2 text-[13px] leading-[1.6] ${
        active
          ? "border-emerald-200 bg-emerald-50 text-[#0d6b45]"
          : "border-amber-200 bg-amber-50 text-amber-700"
      }`}>
        {active ? activeNote : inactiveNote}
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <SummaryTile label="Daily energy" value={`${formatNumber(summary.dailyEnergyKwh)} kWh/day`} />
        <SummaryTile label="Peak demand" value={`${formatNumber(summary.peakDemandKw)} kW`} />
        <SummaryTile label="Surge demand" value={`${formatNumber(summary.surgeDemandKw)} kW`} />
        <SummaryTile label="Daytime load" value={`${formatNumber(summary.daytimeLoadKwh)} kWh`} />
        <SummaryTile label="Nighttime load" value={`${formatNumber(summary.nighttimeLoadKwh)} kWh`} />
      </div>

      <div className={`overflow-auto ${active ? "" : "opacity-60"}`}>
        <table className="w-full min-w-[980px] text-left text-[13px]">
          <thead className="border-y border-line bg-[#f7f9f7] uppercase text-muted dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <tr>
              {["Appliance / Load", "W", "Qty", "Hrs/day", "Day %", "Surge", "Critical", "kWh/day", ""].map((heading) => (
                <th key={heading} className="px-2 py-2 font-medium">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loads.map((load) => {
              const watts = load.powerKw * 1000;
              const kwhDay = load.quantity * load.powerKw * load.hoursPerDay;
              return (
                <tr key={load.id} className="border-b border-line last:border-0 dark:border-slate-800">
                  <td className="px-2 py-2">
                    <input disabled={!active} value={load.label} onChange={(event) => updateLoad(load.id, { label: event.target.value })} className="h-9 w-full rounded-md border border-line bg-white px-2 outline-none focus:border-[#0d6b45] disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-900" />
                  </td>
                  <td className="px-2 py-2"><NumberCell disabled={!active} value={watts} min={0} step={10} onChange={(value) => updateLoad(load.id, { powerKw: value / 1000 })} /></td>
                  <td className="px-2 py-2"><NumberCell disabled={!active} value={load.quantity} min={0} step={1} onChange={(value) => updateLoad(load.id, { quantity: value })} /></td>
                  <td className="px-2 py-2"><NumberCell disabled={!active} value={load.hoursPerDay} min={0} max={24} step={0.5} onChange={(value) => updateLoad(load.id, { hoursPerDay: value })} /></td>
                  <td className="px-2 py-2"><NumberCell disabled={!active} value={load.daytimePercent} min={0} max={100} step={5} onChange={(value) => updateLoad(load.id, { daytimePercent: value, nighttimePercent: 100 - value })} /></td>
                  <td className="px-2 py-2"><NumberCell disabled={!active} value={load.startupSurgeMultiplier ?? 1} min={1} step={0.1} onChange={(value) => updateLoad(load.id, { startupSurgeMultiplier: value })} /></td>
                  <td className="px-2 py-2">
                    <input type="checkbox" disabled={!active} checked={load.critical ?? false} onChange={(event) => updateLoad(load.id, { critical: event.target.checked })} className="h-4 w-4 accent-[#0d6b45] disabled:cursor-not-allowed" />
                  </td>
                  <td className="px-2 py-2">
                    <span className="inline-flex min-w-20 rounded-md bg-[#eef8f1] px-3 py-2 font-mono font-medium tabular-nums text-[#0d6b45]">{formatNumber(kwhDay)}</span>
                  </td>
                  <td className="px-2 py-2 text-right">
                    <button type="button" disabled={!active} onClick={() => removeLoad(load.id)} className="rounded-md border border-red-100 bg-red-50 px-2 py-1 text-[12px] font-medium text-red-700 disabled:cursor-not-allowed disabled:opacity-40">Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function appliance(id: string, label: string, watts: number, quantity: number, hoursPerDay: number, daytimePercent: number, critical: boolean, surge: number): LoadInput {
  return {
    id,
    label,
    quantity,
    powerKw: watts / 1000,
    hoursPerDay,
    daytimePercent,
    nighttimePercent: 100 - daytimePercent,
    startupSurgeMultiplier: surge,
    critical
  };
}

function NumberCell({ value, onChange, min, max, step, disabled }: { value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; disabled?: boolean }) {
  return (
    <input
      type="number"
      disabled={disabled}
      value={Number(value.toFixed(3))}
      min={min}
      max={max}
      step={step}
      onChange={(event) => onChange(Number(event.target.value))}
      className="h-9 w-24 rounded-md border border-line bg-white px-2 font-mono text-[13px] outline-none focus:border-[#0d6b45] disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-900"
    />
  );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line bg-[#f8faf8] p-3 dark:border-slate-800 dark:bg-slate-900">
      <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">{label}</div>
      <div className="mt-2 font-mono text-[16px] font-medium tabular-nums text-ink dark:text-white">{value}</div>
    </div>
  );
}
