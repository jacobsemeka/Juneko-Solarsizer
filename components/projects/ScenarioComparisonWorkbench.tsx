"use client";

import { useState } from "react";

type ScenarioKey = "gridTie" | "hybrid" | "offGrid" | "microgrid";

type ComparisonRow = {
  metric: string;
  gridTie: string;
  hybrid: string;
  offGrid: string;
  microgrid: string;
  info: string;
};

type SnapshotItem = {
  label: string;
  value: string;
  detail: string;
};

type ScenarioSnapshot = {
  label: string;
  items: SnapshotItem[];
};

const defaultAssumptions = {
  dailyDemand: 1091,
  peakDemand: 81.41,
  location: "Kura Cluster, Kano",
  peakSunHours: 5.5,
  reliabilityTarget: 98,
  currency: "NGN",
  analysisPeriod: 20
};

const baseValues = {
  dailyDemand: 1091,
  peakDemand: 81.41,
  reliabilityTarget: 98,
  analysisPeriod: 20,
  peakSunHours: 5.5,
  currency: "NGN",
  exchangeRate: 1620,
  pv: { gridTie: 105, hybrid: 221, offGrid: 251, microgrid: 236 },
  battery: { hybrid: 1387, offGrid: 1926, microgrid: 1734 },
  generator: { hybrid: 52.75, offGrid: 73.27, microgrid: 68.14 },
  capex: { gridTie: 506, hybrid: 1058, offGrid: 1150, microgrid: 1242 },
  lcoe: { gridTie: 198, hybrid: 241, offGrid: 265, microgrid: 253 },
  renewable: { gridTie: 41, hybrid: 98, offGrid: 98, microgrid: 98 }
};

const locationPresets = [
  { location: "Kura Cluster, Kano", peakSunHours: 5.5 },
  { location: "Lagos", peakSunHours: 4.6 },
  { location: "Abuja", peakSunHours: 5.3 },
  { location: "Port Harcourt", peakSunHours: 4.2 },
  { location: "Maiduguri", peakSunHours: 6 },
  { location: "Kaduna", peakSunHours: 5.6 },
  { location: "Enugu", peakSunHours: 4.8 },
  { location: "Ibadan", peakSunHours: 4.9 }
];

export function ScenarioComparisonWorkbench({
  rows,
  snapshots
}: {
  rows: ComparisonRow[];
  snapshots: Record<ScenarioKey, ScenarioSnapshot>;
}) {
  const [assumptions, setAssumptions] = useState(defaultAssumptions);
  const selectedSnapshot = snapshots.microgrid;
  const outputRows = buildScenarioRowsFromAssumptions(rows, assumptions);

  function updateAssumption(key: keyof typeof defaultAssumptions, value: string | number) {
    setAssumptions((current) => ({ ...current, [key]: value }));
  }

  function resetAssumptions() {
    setAssumptions(defaultAssumptions);
  }

  return (
    <>
      <section id="scenario-comparison" className="grid gap-3">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink dark:text-white">Scenario Comparison</h2>
        <div className="rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-5 rounded-md border border-line bg-[#f8faf8] p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">Shared Comparison Assumptions</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={resetAssumptions} className="rounded-md border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                  Reset Assumptions
                </button>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <NumericAssumptionControl label="Daily Energy Demand" value={assumptions.dailyDemand} unit="kWh/day" min={100} max={5000} step={10} detail="Same load profile" onChange={(value) => updateAssumption("dailyDemand", value)} />
              <NumericAssumptionControl label="Peak Demand" value={assumptions.peakDemand} unit="kW" min={5} max={500} step={0.5} detail="Same demand model" onChange={(value) => updateAssumption("peakDemand", value)} />
              <SolarResourceControl
                location={assumptions.location}
                peakSunHours={assumptions.peakSunHours}
                onLocationChange={(location, peakSunHours) => {
                  updateAssumption("location", location);
                  updateAssumption("peakSunHours", peakSunHours);
                }}
                onPeakSunHoursChange={(value) => updateAssumption("peakSunHours", value)}
              />
              <NumericAssumptionControl label="Reliability Target" value={assumptions.reliabilityTarget} unit="%" min={80} max={99.9} step={0.1} detail="Same design target" onChange={(value) => updateAssumption("reliabilityTarget", value)} />
              <CurrencyField value={assumptions.currency} onChange={(value) => updateAssumption("currency", value)} />
              <NumericAssumptionControl label="Analysis Period" value={assumptions.analysisPeriod} unit="years" min={1} max={30} step={1} detail="Planning horizon" onChange={(value) => updateAssumption("analysisPeriod", value)} />
            </div>
          </div>

          <div className="mb-3">
            <div className="text-[12px] font-medium text-ink dark:text-white">Scenario Engine Outputs</div>
            <p className="mt-1 text-[13px] leading-[1.6] text-muted dark:text-slate-400">Grid-Tie sizes PV only; Hybrid adds storage and backup; Off-grid sizes for autonomy; Microgrid includes distribution and diversity allowance.</p>
          </div>
          <div className="overflow-auto">
            <table className="w-full min-w-[900px] text-left text-[13px]">
              <thead className="border-y border-line bg-[#f7f9f7] uppercase text-muted dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <tr>{["Metric", "Grid-Tie", "Hybrid", "Off-grid", "Microgrid"].map((head) => <th key={head} className="px-3 py-2 font-medium">{head}</th>)}</tr>
              </thead>
              <tbody>
                {outputRows.map((row) => (
                  <tr key={row.metric} className="border-b border-line last:border-0 dark:border-slate-800">
                    <td className="px-3 py-3 font-medium text-ink dark:text-white">
                      <span>{row.metric}</span>
                      <MetricInfo text={row.info} />
                    </td>
                    <ComparisonCell value={row.gridTie} />
                    <ComparisonCell value={row.hybrid} />
                    <ComparisonCell value={row.offGrid} />
                    <ComparisonCell value={row.microgrid} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink dark:text-white">Engineering Results Snapshot</h2>
        <div className="rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-4">
            <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">Selected Scenario</div>
            <h3 className="mt-1 text-[12px] font-medium leading-[1.2] text-ink dark:text-white">{selectedSnapshot.label}</h3>
            <p className="mt-1 text-[13px] leading-[1.6] text-muted dark:text-slate-400">Results shown from the current engineering selection.</p>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.08em] text-muted dark:text-slate-500">Source: Scenario Comparison &gt; {selectedSnapshot.label}</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {selectedSnapshot.items.map((item) => (
              <InfoTile key={item.label} label={item.label} value={item.value} detail={item.detail} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function SolarResourceControl({
  location,
  peakSunHours,
  onLocationChange,
  onPeakSunHoursChange
}: {
  location: string;
  peakSunHours: number;
  onLocationChange: (location: string, peakSunHours: number) => void;
  onPeakSunHoursChange: (value: number) => void;
}) {
  const normalizedSunHours = clamp(peakSunHours, 2.5, 7.5);
  const selectedPreset = locationPresets.find((preset) => preset.location === location);

  return (
    <div className="rounded-md border border-line bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
      <label>
        <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">Location</span>
        <select
          value={selectedPreset?.location ?? locationPresets[0].location}
          onChange={(event) => {
            const preset = locationPresets.find((item) => item.location === event.target.value);
            if (preset) {
              onLocationChange(preset.location, preset.peakSunHours);
            }
          }}
          className="mt-2 w-full rounded-md border border-line bg-[#f8faf8] px-3 py-2 font-mono text-[13px] font-medium tabular-nums text-ink outline-none transition focus:border-[#0d6b45] dark:border-slate-800 dark:bg-slate-900 dark:text-white"
        >
          {locationPresets.map((preset) => (
            <option key={preset.location} value={preset.location}>
              {preset.location}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-3">
        <div className="flex items-end justify-between gap-3">
          <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">Peak Sun Hours</span>
          <span className="font-mono text-[13px] font-medium tabular-nums text-ink dark:text-white">{formatNumber(normalizedSunHours)} h/day</span>
        </div>
        <input
          type="range"
          value={normalizedSunHours}
          min={2.5}
          max={7.5}
          step={0.1}
          onChange={(event) => onPeakSunHoursChange(Number(event.target.value))}
          className="mt-2 w-full accent-[#0d6b45]"
        />
        <div className="mt-1 flex justify-between text-[11px] text-muted dark:text-slate-500">
          <span>2.5</span>
          <span>Solar resource used in PV sizing</span>
          <span>7.5</span>
        </div>
      </div>
    </div>
  );
}

function CurrencyField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="rounded-md border border-line bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
      <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">Currency</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-md border border-line bg-[#f8faf8] px-3 py-2 font-mono text-[13px] font-medium tabular-nums text-ink outline-none transition focus:border-[#0d6b45] dark:border-slate-800 dark:bg-slate-900 dark:text-white"
      >
        <option value="NGN">NGN</option>
        <option value="USD">USD</option>
      </select>
      <span className="mt-2 block text-[11px] leading-[1.6] text-muted dark:text-slate-400">Cost display basis</span>
    </label>
  );
}

function NumericAssumptionControl({
  label,
  value,
  unit,
  min,
  max,
  step,
  detail,
  onChange
}: {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  detail: string;
  onChange: (value: number) => void;
}) {
  const normalizedValue = clamp(value, min, max);

  function commit(nextValue: number) {
    onChange(Number(clamp(nextValue, min, max).toFixed(step < 1 ? 1 : 0)));
  }

  return (
    <div className="rounded-md border border-line bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">{label}</div>
          <div className="mt-2 font-mono text-[13px] font-medium tabular-nums text-ink dark:text-white">
            {formatNumber(normalizedValue)} <span className="font-sans text-[11px] font-normal text-muted dark:text-slate-400">{unit}</span>
          </div>
        </div>
      </div>
      <input
        type="range"
        value={normalizedValue}
        min={min}
        max={max}
        step={step}
        onChange={(event) => commit(Number(event.target.value))}
        className="mt-3 w-full accent-[#0d6b45]"
      />
      <div className="mt-1 flex justify-between text-[11px] text-muted dark:text-slate-500">
        <span>{formatNumber(min)}</span>
        <span>{detail}</span>
        <span>{formatNumber(max)}</span>
      </div>
    </div>
  );
}

function buildScenarioRowsFromAssumptions(rows: ComparisonRow[], assumptions: typeof defaultAssumptions): ComparisonRow[] {
  const dailyDemand = assumptions.dailyDemand;
  const peakDemand = assumptions.peakDemand;
  const reliabilityTarget = assumptions.reliabilityTarget;
  const analysisPeriod = assumptions.analysisPeriod;
  const peakSunHours = assumptions.peakSunHours;
  const currency = assumptions.currency.trim() || baseValues.currency;

  const demandFactor = clamp(dailyDemand / baseValues.dailyDemand, 0.2, 5);
  const peakFactor = clamp(peakDemand / baseValues.peakDemand, 0.2, 5);
  const reliabilityFactor = clamp(1 + (reliabilityTarget - baseValues.reliabilityTarget) * 0.035, 0.85, 1.25);
  const periodFactor = clamp(baseValues.analysisPeriod / analysisPeriod, 0.5, 1.5);
  const sunFactor = clamp(baseValues.peakSunHours / peakSunHours, 0.65, 1.8);
  const pvCapexWeight = 0.42 + (sunFactor - 1) * 0.22;
  const generatorEnergyFactor = 0.65 * peakFactor + 0.25 * demandFactor + 0.1 * reliabilityFactor;
  const capexPeakFactor = 1 + (peakFactor - 1) * 0.12;
  const lcoePeakFactor = 1 + (peakFactor - 1) * 0.05;
  const renewableSunAdjustment = (1 / sunFactor - 1) * 8;
  const renewableDemandAdjustment = (demandFactor - 1) * -1.5;

  const values = {
    pv: {
      gridTie: baseValues.pv.gridTie * demandFactor * sunFactor,
      hybrid: baseValues.pv.hybrid * demandFactor * reliabilityFactor * sunFactor,
      offGrid: baseValues.pv.offGrid * demandFactor * reliabilityFactor * sunFactor,
      microgrid: baseValues.pv.microgrid * demandFactor * reliabilityFactor * sunFactor
    },
    battery: {
      hybrid: baseValues.battery.hybrid * demandFactor * reliabilityFactor,
      offGrid: baseValues.battery.offGrid * demandFactor * reliabilityFactor,
      microgrid: baseValues.battery.microgrid * demandFactor * reliabilityFactor
    },
    generator: {
      hybrid: baseValues.generator.hybrid * generatorEnergyFactor,
      offGrid: baseValues.generator.offGrid * generatorEnergyFactor,
      microgrid: baseValues.generator.microgrid * generatorEnergyFactor
    },
    capex: {
      gridTie: baseValues.capex.gridTie * demandFactor * capexPeakFactor * (1 + (sunFactor - 1) * 0.55),
      hybrid: baseValues.capex.hybrid * demandFactor * reliabilityFactor * capexPeakFactor * (1 + pvCapexWeight * (sunFactor - 1)),
      offGrid: baseValues.capex.offGrid * demandFactor * reliabilityFactor * capexPeakFactor * (1 + pvCapexWeight * (sunFactor - 1)),
      microgrid: baseValues.capex.microgrid * demandFactor * reliabilityFactor * capexPeakFactor * (1 + pvCapexWeight * (sunFactor - 1))
    },
    lcoe: {
      gridTie: baseValues.lcoe.gridTie * demandFactor * periodFactor * lcoePeakFactor * (1 + (sunFactor - 1) * 0.45),
      hybrid: baseValues.lcoe.hybrid * demandFactor * reliabilityFactor * periodFactor * lcoePeakFactor * (1 + (sunFactor - 1) * 0.3),
      offGrid: baseValues.lcoe.offGrid * demandFactor * reliabilityFactor * periodFactor * lcoePeakFactor * (1 + (sunFactor - 1) * 0.3),
      microgrid: baseValues.lcoe.microgrid * demandFactor * reliabilityFactor * periodFactor * lcoePeakFactor * (1 + (sunFactor - 1) * 0.3)
    },
    renewable: {
      gridTie: clamp(baseValues.renewable.gridTie + renewableSunAdjustment * 0.7 + renewableDemandAdjustment, 0, 95),
      hybrid: clamp(baseValues.renewable.hybrid + renewableSunAdjustment + renewableDemandAdjustment + (reliabilityTarget - baseValues.reliabilityTarget) * 0.1, 0, 99),
      offGrid: clamp(baseValues.renewable.offGrid + renewableSunAdjustment + renewableDemandAdjustment + (reliabilityTarget - baseValues.reliabilityTarget) * 0.12, 0, 99),
      microgrid: clamp(baseValues.renewable.microgrid + renewableSunAdjustment + renewableDemandAdjustment + (reliabilityTarget - baseValues.reliabilityTarget) * 0.1, 0, 99)
    }
  };

  return rows.map((row) => {
    if (row.metric === "PV Size") {
      return { ...row, gridTie: `${formatNumber(values.pv.gridTie)} kWp`, hybrid: `${formatNumber(values.pv.hybrid)} kWp`, offGrid: `${formatNumber(values.pv.offGrid)} kWp`, microgrid: `${formatNumber(values.pv.microgrid)} kWp` };
    }
    if (row.metric === "Battery Size") {
      return { ...row, gridTie: "N/A", hybrid: `${formatNumber(values.battery.hybrid)} kWh`, offGrid: `${formatNumber(values.battery.offGrid)} kWh`, microgrid: `${formatNumber(values.battery.microgrid)} kWh` };
    }
    if (row.metric === "Generator Size") {
      return { ...row, gridTie: "N/A", hybrid: `${formatNumber(values.generator.hybrid)} kVA`, offGrid: `${formatNumber(values.generator.offGrid)} kVA`, microgrid: `${formatNumber(values.generator.microgrid)} kVA` };
    }
    if (row.metric === "CAPEX") {
      return { ...row, gridTie: moneyMillions(currency, values.capex.gridTie), hybrid: moneyMillions(currency, values.capex.hybrid), offGrid: moneyMillions(currency, values.capex.offGrid), microgrid: moneyMillions(currency, values.capex.microgrid) };
    }
    if (row.metric === "LCOE") {
      return { ...row, gridTie: moneyPerKwh(currency, values.lcoe.gridTie), hybrid: moneyPerKwh(currency, values.lcoe.hybrid), offGrid: moneyPerKwh(currency, values.lcoe.offGrid), microgrid: moneyPerKwh(currency, values.lcoe.microgrid) };
    }
    if (row.metric === "Renewable Fraction") {
      return { ...row, gridTie: `${formatNumber(values.renewable.gridTie)}%`, hybrid: `${formatNumber(values.renewable.hybrid)}%`, offGrid: `${formatNumber(values.renewable.offGrid)}%`, microgrid: `${formatNumber(values.renewable.microgrid)}%` };
    }
    if (row.metric === "Reliability") {
      const reliability = `${formatNumber(reliabilityTarget)}%`;
      return { ...row, hybrid: reliability, offGrid: reliability, microgrid: reliability };
    }
    return row;
  });
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function moneyMillions(currency: string, value: number) {
  if (currency === "USD") {
    return `USD ${formatNumber((value * 1_000_000) / baseValues.exchangeRate)}`;
  }

  return `${currency} ${formatNumber(value)}M`;
}

function moneyPerKwh(currency: string, value: number) {
  if (currency === "USD") {
    return `USD ${formatNumber(value / baseValues.exchangeRate)}/kWh`;
  }

  return `${currency} ${formatNumber(value)}/kWh`;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: value >= 100 ? 0 : 2 }).format(value);
}

function MetricInfo({ text }: { text: string }) {
  return (
    <span className="group relative ml-2 inline-flex align-middle">
      <button type="button" aria-label={text} className="flex h-5 w-5 items-center justify-center rounded-full border border-line bg-white text-[11px] font-medium text-muted transition hover:border-[#0d6b45] hover:text-[#0d6b45] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
        i
      </button>
      <span className="pointer-events-none absolute left-0 top-7 z-20 hidden w-72 rounded-md border border-line bg-white p-3 text-[11px] font-normal leading-[1.6] text-muted shadow-lg group-hover:block dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
        {text}
      </span>
    </span>
  );
}

function ComparisonCell({ value }: { value: string }) {
  return (
    <td className="px-3 py-3 font-mono text-[13px] tabular-nums text-ink dark:text-slate-200">
      {value}
    </td>
  );
}

function InfoTile({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-md border border-line bg-[#f8faf8] p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">{label}</div>
      <div data-kpi="true" className="mt-2 text-[26px] font-medium leading-[1.2] tabular-nums text-ink dark:text-white">{value}</div>
      {detail ? <div className="mt-1 text-[11px] leading-[1.6] text-muted dark:text-slate-400">{detail}</div> : null}
    </div>
  );
}
