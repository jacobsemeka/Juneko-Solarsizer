"use client";

import { useState, type FormEvent } from "react";
import { ChartCard } from "@/components/ChartCard";
import { EnergyFlowChart } from "@/components/EnergyFlowChart";
import { LoadProfileChart } from "@/components/LoadProfileChart";
import { MetricCard } from "@/components/MetricCard";
import { BatterySocChart } from "@/components/charts/BatterySocChart";
import { DispatchStackChart } from "@/components/charts/DispatchStackChart";
import { GeneratorRuntimeChart } from "@/components/charts/GeneratorRuntimeChart";
import { ApplianceLoadBuilder, type ApplianceLoadBuilderPayload } from "@/components/scenarios/ApplianceLoadBuilder";
import { ScenarioWorkbench, WorkbenchTabPanel } from "@/components/scenarios/ScenarioWorkbench";
import { ProfessionalBomTable } from "@/components/scenarios/ProfessionalBomTable";
import { InfoPanel, InfoRow, InputPanel, NumberInput, SelectInput } from "@/components/scenarios/WorkbenchPrimitives";
import { createOffGridBom, type BomResult } from "@/lib/engines/bomEngine";
import { defaultOffGridInput, runOffGridScenarioEngine, type OffGridInput } from "@/lib/engines/scenarios/offGrid";
import type { BatteryChemistry } from "@/lib/types";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const formatNumber = (value: number) => Math.round(value).toLocaleString("en-NG");
const formatOne = (value: number) => (Math.round(value * 10) / 10).toLocaleString("en-NG");
const money = (value: number) => `NGN ${formatNumber(value)}`;
const workbenchTabs = [
  { id: "inputs", label: "Inputs" },
  { id: "sizing", label: "Sizing" },
  { id: "dispatch", label: "Dispatch" },
  { id: "energy", label: "Energy" },
  { id: "financials", label: "Financials" },
  { id: "bom", label: "BOM" },
  { id: "warnings", label: "Warnings" },
  { id: "report", label: "Report" }
];

type OffGridCalculatorInput = OffGridInput;
const defaultInputs = defaultOffGridInput;
type LoadSource = "manual" | "builder";
const reliabilityTargets = [95, 97, 98, 99, 99.5] as const;
type ValidationStatus = "Pass" | "Watch" | "Critical";
type ValidationCheck = { label: string; status: ValidationStatus; detail: string };
type ValidationGroup = { title: string; summary: string; checks: ValidationCheck[] };

export default function OffGridScenarioPage() {
  const [draft, setDraft] = useState(defaultInputs);
  const [inputs, setInputs] = useState(defaultInputs);
  const [activeTab, setActiveTab] = useState("inputs");
  const [loadSource, setLoadSource] = useState<LoadSource>("manual");
  const [builderPayload, setBuilderPayload] = useState<ApplianceLoadBuilderPayload | null>(null);
  const [reliabilityTargetView, setReliabilityTargetView] = useState(98);
  const result = runOffGridScenarioEngine(inputs);
  const { project } = result;
  const { load, sizing, dispatch, financial } = result;
  const autonomyHours = inputs.autonomyDays * 24;
  const offGridSafetyFactor = inputs.worstMonthSafetyFactor;
  const dieselOnlyAnnualCost = result.dieselOnlyAnnualCost;
  const dieselOnlySavings = result.dieselOnlySavings;
  const bom = createOffGridBom(project, sizing);
  const bomCapex = bom.totals.total;
  const bomBackedLcoe = (bomCapex + financial.annualOpex * project.financial.projectLifetimeYears + financial.batteryReplacementCost) / Math.max(load.annualEnergyDemandKwh * project.financial.projectLifetimeYears, 1);
  const bomBackedRequiredTariff = (bomCapex / project.financial.projectLifetimeYears + financial.annualOpex + financial.batteryReplacementCost / project.financial.projectLifetimeYears) / Math.max(load.annualEnergyDemandKwh * (project.financial.collectionEfficiency ?? 0.9), 1);
  const bomBackedPayback = dieselOnlySavings > 0 ? bomCapex / dieselOnlySavings : financial.paybackYears;
  const dieselLitresAvoided = Math.max(0, dieselOnlyLitresForLoad(load.annualEnergyDemandKwh, inputs.fuelConsumption) - dispatch.dieselLitres);
  const costBreakdown = buildOffGridCostBreakdown(bom);
  const alternatives = buildOffGridAlternatives(sizing, financial, dispatch);
  const reliabilitySensitivityRows = buildOffGridReliabilityRows({
    sizing,
    dispatch,
    bomCapex,
    lcoe: bomBackedLcoe,
    annualLoadKwh: load.annualEnergyDemandKwh
  });
  const selectedReliabilityRow = reliabilitySensitivityRows.find((row) => row.target === reliabilityTargetView) ?? reliabilitySensitivityRows[2];
  const monthlyPerformance = buildMonthlyPerformance(
    sizing.pvAnnualGenerationKwh,
    load.annualEnergyDemandKwh,
    dispatch.generatorKwh,
    dispatch.curtailedKwh,
    dispatch.unmetLoadKwh
  );
  const nightCoverageHours = Math.round((sizing.batteryUsableKwh / Math.max(load.nighttimeLoadKwh, 1)) * 12);
  const dieselOnlyLitres = load.annualEnergyDemandKwh * inputs.fuelConsumption;
  const generatorReductionPercent = dieselOnlyLitres > 0
    ? Math.max(0, Math.min(100, (1 - dispatch.dieselLitres / dieselOnlyLitres) * 100))
    : 0;
  const generatorHoursPerDay = dispatch.hourly.filter((point) => (point.generatorKw ?? 0) > 0).length;
  const generatorStartsPerDay = dispatch.hourly.reduce((starts, point, index, hourly) => {
    const running = (point.generatorKw ?? 0) > 0;
    const wasRunning = index > 0 ? (hourly[index - 1].generatorKw ?? 0) > 0 : false;
    return starts + (running && !wasRunning ? 1 : 0);
  }, 0);
  const unservedHoursPerDay = dispatch.hourly.filter((point) => (point.unmetKw ?? 0) > 0).length;
  const energyMixTotal = Math.max(dispatch.pvServedKwh + dispatch.batteryServedKwh + dispatch.generatorKwh + dispatch.unmetLoadKwh, 1);
  const energyMixData = [
    { name: "PV direct", value: (dispatch.pvServedKwh / energyMixTotal) * 100, color: "#0d6b45" },
    { name: "Battery discharge", value: (dispatch.batteryServedKwh / energyMixTotal) * 100, color: "#1769aa" },
    { name: "Generator", value: (dispatch.generatorKwh / energyMixTotal) * 100, color: "#c64a36" },
    { name: "Unserved load", value: (dispatch.unmetLoadKwh / energyMixTotal) * 100, color: "#111827" }
  ];
  const allowedUnmetLoadKwh = load.annualEnergyDemandKwh * (inputs.acceptableUnmetLoadPercent / 100);
  const validationGroups: ValidationGroup[] = [
    {
      title: "Reliability",
      summary: `${dispatch.reliability}% modeled reliability`,
      checks: [
        {
          label: "Reliability target",
          status: dispatch.reliability >= inputs.targetReliability ? "Pass" : dispatch.reliability < inputs.targetReliability - 1 ? "Critical" : "Watch",
          detail: `${dispatch.reliability}% modeled reliability against ${inputs.targetReliability}% target.`
        },
        {
          label: "Unmet load limit",
          status: dispatch.unmetLoadKwh <= allowedUnmetLoadKwh ? "Pass" : dispatch.unmetLoadKwh > allowedUnmetLoadKwh * 2 ? "Critical" : "Watch",
          detail: `${formatNumber(dispatch.unmetLoadKwh)} kWh/year unmet load; allowed ${formatNumber(allowedUnmetLoadKwh)} kWh/year.`
        }
      ]
    },
    {
      title: "Battery",
      summary: `${sizing.batteryCyclesPerYear} cycles/year`,
      checks: [
        {
          label: "Cycle duty",
          status: sizing.batteryCyclesPerYear <= 350 ? "Pass" : sizing.batteryCyclesPerYear > 450 ? "Critical" : "Watch",
          detail: `${sizing.batteryCyclesPerYear} cycles/year; review battery life if above 350 cycles/year.`
        },
        {
          label: "Autonomy reserve",
          status: nightCoverageHours >= autonomyHours * 0.5 ? "Pass" : nightCoverageHours < autonomyHours * 0.35 ? "Critical" : "Watch",
          detail: `${autonomyHours} hours target autonomy with ${nightCoverageHours} hours night coverage proxy.`
        }
      ]
    },
    {
      title: "Generator",
      summary: `${formatNumber(sizing.dieselRuntimeHoursPerYear)} h/year runtime`,
      checks: [
        {
          label: "Backup capacity",
          status: sizing.generatorKva <= load.surgeDemandKw * 1.7 ? "Pass" : sizing.generatorKva > load.surgeDemandKw * 2.2 ? "Critical" : "Watch",
          detail: `${sizing.generatorKva} kVA generator against ${formatNumber(load.surgeDemandKw)} kW surge demand.`
        },
        {
          label: "Runtime limit",
          status: sizing.dieselRuntimeHoursPerYear <= inputs.generatorMaximumRuntimeHoursYear ? "Pass" : sizing.dieselRuntimeHoursPerYear > inputs.generatorMaximumRuntimeHoursYear * 1.25 ? "Critical" : "Watch",
          detail: `${formatNumber(sizing.dieselRuntimeHoursPerYear)} h/year modeled runtime against ${formatNumber(inputs.generatorMaximumRuntimeHoursYear)} h/year limit.`
        }
      ]
    },
    {
      title: "Design Validation",
      summary: `${formatNumber(load.criticalLoadKwh)} kWh/day critical load`,
      checks: [
        {
          label: "Critical load coverage",
          status: dispatch.unmetLoadKwh <= load.annualEnergyDemandKwh * 0.01 ? "Pass" : "Watch",
          detail: `${formatNumber(load.criticalLoadKwh)} kWh/day critical load basis with ${formatNumber(dispatch.unmetLoadKwh)} kWh/year unmet load.`
        },
        {
          label: "Generator sizing floor",
          status: sizing.generatorKva >= load.peakDemandKw * 0.6 ? "Pass" : "Watch",
          detail: `${sizing.generatorKva} kVA backup against ${formatNumber(load.peakDemandKw)} kW peak demand.`
        }
      ]
    }
  ];
  const validationChecks = validationGroups.flatMap((group) => group.checks);
  const validationPassCount = validationChecks.filter((check) => check.status === "Pass").length;
  const validationWatchCount = validationChecks.filter((check) => check.status === "Watch").length;
  const validationCriticalCount = validationChecks.filter((check) => check.status === "Critical").length;

  function updateNumber(name: keyof OffGridCalculatorInput, value: string) {
    setDraft((current) => ({ ...current, [name]: Number(value) }));
  }

  function updateSelect<T extends keyof OffGridCalculatorInput>(name: T, value: OffGridCalculatorInput[T]) {
    setDraft((current) => ({ ...current, [name]: value }));
  }

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextInputs = loadSource === "builder" && builderPayload
      ? applyBuilderLoadToInputs(draft, builderPayload)
      : draft;
    setDraft(nextInputs);
    setInputs(nextInputs);
    setActiveTab("sizing");
  }

  function resetCalculator() {
    setDraft(defaultInputs);
    setInputs(defaultInputs);
    setLoadSource("manual");
    setBuilderPayload(null);
    setReliabilityTargetView(98);
    setActiveTab("inputs");
  }

  function syncBuilderLoad(payload: ApplianceLoadBuilderPayload) {
    setBuilderPayload(payload);
    if (loadSource !== "builder") {
      return;
    }
    setDraft((current) => applyBuilderLoadToInputs(current, payload));
  }

  function exportReportCsv() {
    const rows = [
      ["Metric", "Value"],
      ["Scenario", "Off-grid"],
      ["Community", project.setup.community],
      ["PV", `${sizing.pvKwp} kWp`],
      ["Battery", `${sizing.batteryNominalKwh} kWh`],
      ["Generator", `${sizing.generatorKva} kVA`],
      ["Inverter", `${sizing.inverterKw} kW`],
      ["Reliability", `${dispatch.reliability}%`],
      ["Autonomy", `${autonomyHours} hours`],
      ["Renewable Fraction", `${dispatch.renewableFraction}%`],
      ["Unmet Load", `${formatNumber(dispatch.unmetLoadKwh)} kWh/year`],
      ["LCOE", `${money(bomBackedLcoe)}/kWh`],
      ["BOM CAPEX", money(bomCapex)],
      ["Generator Runtime", `${formatNumber(sizing.dieselRuntimeHoursPerYear)} h/year`],
      ["Diesel Consumption", `${formatNumber(dispatch.dieselLitres)} L/year`]
    ];
    const csv = rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "juneko-off-grid-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function updateLoadSource(value: string) {
    const nextSource = value as LoadSource;
    setLoadSource(nextSource);
    if (nextSource === "builder" && builderPayload) {
      setDraft((current) => applyBuilderLoadToInputs(current, builderPayload));
    }
  }

  return (
    <ScenarioWorkbench
      scenario="off-grid"
      badge="Off-grid"
      mode="PV / BESS / Generator"
      title="Standalone reliability model"
      description="Autonomy, unmet load, fuel exposure and lifecycle economics."
      statusTitle="Design intent"
      status={[
        { label: "Autonomy target", value: `${autonomyHours} hours` },
        { label: "Reliability target", value: `${inputs.targetReliability}%` },
        { label: "Battery reserve SOC", value: `${inputs.reserveSoc * 100}%` },
        { label: "Off-grid safety factor", value: `${offGridSafetyFactor}x` }
      ]}
      tabs={workbenchTabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      <WorkbenchTabPanel active={activeTab === "inputs"}>
      <form id="setup" onSubmit={calculate} className="grid gap-4 border border-line bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Inputs</div>
            <h2 className="mt-1 text-xl font-semibold text-ink">Load, battery, generator and builder assumptions</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">Edit the off-grid demand, autonomy, battery reserve and generator assumptions, then calculate to refresh sizing, dispatch and economics.</p>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="border border-juneko-green bg-juneko-green px-4 py-2 text-sm font-semibold text-white">Calculate</button>
            <button type="button" onClick={resetCalculator} className="border border-line bg-white px-4 py-2 text-sm font-semibold text-ink">Reset</button>
          </div>
        </div>
        <section className="grid gap-5 xl:grid-cols-3">
          <InputPanel title="Load">
            <SelectInput label="Sizing load source" value={loadSource} onChange={updateLoadSource}>
              <option value="manual">Manual daily load</option>
              <option value="builder">Appliance load builder</option>
            </SelectInput>
            <NumberInput label="Households" disabled={loadSource === "builder"} value={draft.households} onChange={(value) => updateNumber("households", value)} />
            <NumberInput label="Household demand" unit="kWh/day each" step="0.01" disabled={loadSource === "builder"} value={draft.householdKwhDay} onChange={(value) => updateNumber("householdKwhDay", value)} />
            <NumberInput label="Productive loads" unit="kWh/day" disabled={loadSource === "builder"} value={draft.productiveKwhDay} onChange={(value) => updateNumber("productiveKwhDay", value)} />
            <NumberInput label="Critical loads" unit="kWh/day" disabled={loadSource === "builder"} value={draft.criticalKwhDay} onChange={(value) => updateNumber("criticalKwhDay", value)} />
            <NumberInput label="Load growth" unit="%/year" step="0.1" value={draft.loadGrowthPercent} onChange={(value) => updateNumber("loadGrowthPercent", value)} />
            <SelectInput label="Reliability target" value={String(draft.targetReliability)} onChange={(value) => updateSelect("targetReliability", Number(value) as 95 | 98 | 99)}>
              <option value="95">95%</option>
              <option value="98">98%</option>
              <option value="99">99%</option>
            </SelectInput>
          </InputPanel>
          <InputPanel title="Battery">
            <NumberInput label="Autonomy" unit="days" step="0.25" value={draft.autonomyDays} onChange={(value) => updateNumber("autonomyDays", value)} />
            <NumberInput label="Acceptable unmet load" unit="%" step="0.1" value={draft.acceptableUnmetLoadPercent} onChange={(value) => updateNumber("acceptableUnmetLoadPercent", value)} />
            <NumberInput label="Worst-month safety factor" step="0.05" value={draft.worstMonthSafetyFactor} onChange={(value) => updateNumber("worstMonthSafetyFactor", value)} />
            <SelectInput label="Battery chemistry" value={draft.batteryChemistry} onChange={(value) => updateSelect("batteryChemistry", value as BatteryChemistry)}>
              <option value="lfp">LFP</option>
              <option value="nmc">NMC</option>
              <option value="lead-acid">Lead-acid</option>
            </SelectInput>
            <NumberInput label="Depth of discharge" step="0.01" value={draft.depthOfDischarge} onChange={(value) => updateNumber("depthOfDischarge", value)} />
            <NumberInput label="Reserve SOC" step="0.01" value={draft.reserveSoc} onChange={(value) => updateNumber("reserveSoc", value)} />
            <NumberInput label="Battery lifetime" unit="years" value={draft.batteryLifetimeYears} onChange={(value) => updateNumber("batteryLifetimeYears", value)} />
            <NumberInput label="Replacement year" unit="year" value={draft.batteryReplacementYear} onChange={(value) => updateNumber("batteryReplacementYear", value)} />
          </InputPanel>
          <InputPanel title="Generator & Diesel">
            <NumberInput label="Surge multiplier" step="0.1" value={draft.surgeMultiplier} onChange={(value) => updateNumber("surgeMultiplier", value)} />
            <NumberInput label="Auto-start SOC" step="0.01" value={draft.generatorAutoStartSoc} onChange={(value) => updateNumber("generatorAutoStartSoc", value)} />
            <NumberInput label="Stop SOC" step="0.01" value={draft.generatorStopSoc} onChange={(value) => updateNumber("generatorStopSoc", value)} />
            <NumberInput label="Minimum loading" step="0.01" value={draft.generatorMinLoading} onChange={(value) => updateNumber("generatorMinLoading", value)} />
            <NumberInput label="Maximum runtime" unit="h/year" value={draft.generatorMaximumRuntimeHoursYear} onChange={(value) => updateNumber("generatorMaximumRuntimeHoursYear", value)} />
            <NumberInput label="Diesel price" unit="NGN/L" value={draft.dieselPricePerLitre} onChange={(value) => updateNumber("dieselPricePerLitre", value)} />
            <NumberInput label="Fuel consumption" unit="L/kWh" step="0.01" value={draft.fuelConsumption} onChange={(value) => updateNumber("fuelConsumption", value)} />
            <NumberInput label="Fuel escalation" unit="%/year" step="0.1" value={draft.fuelEscalationPercent} onChange={(value) => updateNumber("fuelEscalationPercent", value)} />
            <NumberInput label="Maintenance interval" unit="hours" value={draft.maintenanceIntervalHours} onChange={(value) => updateNumber("maintenanceIntervalHours", value)} />
          </InputPanel>
        </section>
        <ApplianceLoadBuilder
          title="Load Builder"
          active={loadSource === "builder"}
          showActiveToggle={false}
          activeNote="Active load source: appliance totals drive off-grid sizing after Calculate."
          inactiveNote="Inactive load source: manual daily load fields drive off-grid sizing."
          onChange={syncBuilderLoad}
        />
      </form>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "sizing"}>
      <section id="sizing" className="grid gap-4">
        <div className="border border-line bg-white p-4 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-juneko-green">Recommended System</div>
          <h2 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink">Standalone off-grid system recommendation</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="PV array" value={`${sizing.pvKwp} kWp`} detail={`${formatNumber(sizing.pvAnnualGenerationKwh)} kWh/year`} tone="green" />
            <MetricCard label="Battery storage" value={`${sizing.batteryNominalKwh} kWh`} detail={`${sizing.batteryUsableKwh} kWh usable`} />
            <MetricCard label="Generator" value={`${sizing.generatorKva} kVA`} detail={`${formatNumber(dispatch.dieselLitres)} L/year`} tone="gold" />
            <MetricCard label="Inverter" value={`${sizing.inverterKw} kW`} detail={`${project.technical.inverterSafetyFactor}x surge margin`} tone="blue" />
          </div>
        </div>

        <section className="overflow-auto border border-line bg-white p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-ink">Alternative Designs</h2>
            <table className="mt-3 w-full min-w-[760px] text-left text-sm">
              <thead className="border-y border-line bg-[#f7f9f7] text-[11px] uppercase tracking-[0.06em] text-muted">
                <tr>{["Option", "PV", "Battery", "Generator", "Autonomy", "LCOE / Tariff"].map((head) => <th key={head} className="px-3 py-2 font-medium">{head}</th>)}</tr>
              </thead>
              <tbody>
                {alternatives.map((option) => (
                  <tr key={option.name} className="border-b border-line last:border-0">
                    <td className="px-3 py-3 font-semibold">{option.name}</td>
                    <td className="px-3 py-3">{option.pv}</td>
                    <td className="px-3 py-3">{option.battery}</td>
                    <td className="px-3 py-3">{option.generator}</td>
                    <td className="px-3 py-3">{option.autonomy}</td>
                    <td className="px-3 py-3">{option.lcoe}</td>
                  </tr>
                ))}
              </tbody>
            </table>
        </section>

        <InfoPanel title="Design Metrics">
          <InfoRow label="Battery autonomy" value={`${autonomyHours} hours`} />
          <InfoRow label="Night coverage estimate" value={`${nightCoverageHours} hours`} />
          <InfoRow label="Renewable fraction" value={`${dispatch.renewableFraction}%`} />
          <InfoRow label="Generator reduction" value={`${formatNumber(generatorReductionPercent)}% vs diesel-only`} />
          <InfoRow label="Generator runtime" value={`${formatNumber(sizing.dieselRuntimeHoursPerYear)} h/year`} />
          <InfoRow label="Reliability / unmet load" value={`${dispatch.reliability}% / ${formatNumber(dispatch.unmetLoadKwh)} kWh/year`} />
          <InfoRow label="Worst-month margin" value={`${offGridSafetyFactor}x`} />
          <InfoRow label="Battery cycles" value={`${sizing.batteryCyclesPerYear}/year`} />
        </InfoPanel>

        <section className="grid gap-4 border border-line bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-juneko-green">Reliability Sensitivity</div>
              <h2 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink">Cost of reliability</h2>
              <p className="mt-2 max-w-3xl text-[13px] leading-[1.6] text-muted">
                Adjust the reliability target to see how PV, battery, generator and LCOE move. This is the practical off-grid optimization surface.
              </p>
            </div>
            <label className="grid min-w-[300px] gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Reliability target</span>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={reliabilityTargets.length - 1}
                  step={1}
                  value={reliabilityTargets.findIndex((target) => target === reliabilityTargetView)}
                  onChange={(event) => setReliabilityTargetView(reliabilityTargets[Number(event.target.value)])}
                  className="w-full accent-juneko-green"
                />
                <strong className="min-w-[64px] text-right font-mono text-[18px] font-medium tabular-nums text-ink">{formatOne(reliabilityTargetView)}%</strong>
              </div>
              <div className="flex justify-between text-[11px] text-muted">
                {reliabilityTargets.map((target) => <span key={target}>{formatOne(target)}%</span>)}
              </div>
            </label>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="PV" value={`${formatNumber(selectedReliabilityRow.pvKwp)} kWp`} detail={`${formatOne(selectedReliabilityRow.target)}% reliability case`} tone="green" />
            <MetricCard label="Battery" value={`${formatNumber(selectedReliabilityRow.batteryKwh)} kWh`} detail={`${formatOne(selectedReliabilityRow.autonomyHours)} hours autonomy`} />
            <MetricCard label="Generator" value={`${formatNumber(selectedReliabilityRow.generatorKva)} kVA`} detail={`${formatNumber(selectedReliabilityRow.dieselLitres)} L/year`} tone="gold" />
            <MetricCard label="LCOE" value={`${money(selectedReliabilityRow.lcoe)}/kWh`} detail="BOM-backed estimate" tone="blue" />
          </div>
          <OffGridReliabilityTable rows={reliabilitySensitivityRows} selectedTarget={reliabilityTargetView} />
        </section>
      </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "dispatch"}>
      <section id="dispatch" className="grid gap-4">
        <div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
          <InfoPanel title="Dispatch Strategy">
            <InfoRow label="1. PV priority" value="PV serves load first" />
            <InfoRow label="2. Battery charging" value="Excess PV charges BESS" />
            <InfoRow label="3. Battery discharge" value="Battery serves load when PV is low" />
            <InfoRow label="4. Generator start" value={`${inputs.generatorAutoStartSoc * 100}% SOC`} />
            <InfoRow label="5. Generator stop" value={`${inputs.generatorStopSoc * 100}% SOC`} />
            <InfoRow label="6. Load shedding" value={dispatch.unmetLoadKwh > 0 ? "Only after PV, battery and generator limits" : "Not required in modeled day"} />
          </InfoPanel>
          <InfoPanel title="Dispatch Summary">
            <InfoRow label="PV served" value={`${formatNumber(dispatch.pvServedKwh)} kWh/year`} />
            <InfoRow label="Battery served" value={`${formatNumber(dispatch.batteryServedKwh)} kWh/year`} />
            <InfoRow label="Generator served" value={`${formatNumber(dispatch.generatorKwh)} kWh/year`} />
            <InfoRow label="Unserved load" value={`${formatNumber(dispatch.unmetLoadKwh)} kWh/year`} />
            <InfoRow label="Curtailed PV" value={`${formatNumber(dispatch.curtailedKwh)} kWh/year`} />
            <InfoRow label="Reliability" value={`${dispatch.reliability}%`} />
          </InfoPanel>
        </div>
        <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <ChartCard title="Dispatch Timeline"><DispatchStackChart data={dispatch.hourly} /></ChartCard>
          <ChartCard title="Battery SOC"><BatterySocChart data={dispatch.hourly} /></ChartCard>
        </div>
        <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
          <ChartCard title="Generator Runtime"><GeneratorRuntimeChart data={dispatch.hourly} /></ChartCard>
          <InfoPanel title="Generator Runtime">
            <InfoRow label="Hours/day" value={`${generatorHoursPerDay} h/day`} />
            <InfoRow label="Hours/year" value={`${formatNumber(sizing.dieselRuntimeHoursPerYear)} h/year`} />
            <InfoRow label="Starts/day" value={`${generatorStartsPerDay}`} />
            <InfoRow label="Diesel use" value={`${formatNumber(dispatch.dieselLitres)} L/year`} />
            <InfoRow label="Runtime limit" value={`${formatNumber(inputs.generatorMaximumRuntimeHoursYear)} h/year`} />
            <InfoRow label="Limit check" value={sizing.dieselRuntimeHoursPerYear <= inputs.generatorMaximumRuntimeHoursYear ? "Pass" : "Review"} />
          </InfoPanel>
        </div>
        <div className="grid gap-5 xl:grid-cols-2">
          <InfoPanel title="Worst Month Analysis">
            <InfoRow label="Worst-month safety factor" value={`${offGridSafetyFactor}x`} />
            <InfoRow label="Effective peak sun hours" value={`${sizing.peakSunHours} h/day`} />
            <InfoRow label="Minimum battery reserve" value={`${inputs.reserveSoc * 100}% SOC`} />
            <InfoRow label="Unserved hours/day" value={`${unservedHoursPerDay}`} />
          </InfoPanel>
          <InfoPanel title="Operating Limits">
            <InfoRow label="Battery reserve SOC" value={`${inputs.reserveSoc * 100}%`} />
            <InfoRow label="Minimum generator loading" value={`${inputs.generatorMinLoading * 100}%`} />
            <InfoRow label="Acceptable unmet load" value={`${inputs.acceptableUnmetLoadPercent}%`} />
            <InfoRow label="Generator reduction" value={`${formatNumber(generatorReductionPercent)}% vs diesel-only`} />
          </InfoPanel>
        </div>
      </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "financials"}>
      <section id="financials" className="grid gap-4">
        <div className="flex flex-col gap-4 border border-line bg-white p-4 shadow-sm xl:flex-row xl:items-start xl:justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-juneko-green">Financials</div>
            <h2 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink">Off-grid economic snapshot</h2>
            <p className="mt-2 max-w-3xl text-[13px] leading-[1.6] text-muted">CAPEX is sourced from the active BOM selections. Diesel cost, OPEX, LCOE and tariff use the current off-grid dispatch result.</p>
          </div>
          <button type="button" onClick={() => setActiveTab("bom")} className="h-10 rounded-md border border-juneko-green bg-white px-4 text-[13px] font-medium text-juneko-green shadow-sm hover:bg-[#eef8f1]">Open BOM</button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="BOM CAPEX" value={money(bomCapex)} detail="Equipment, margin and contingency" />
          <MetricCard label="Annual OPEX" value={`${money(financial.annualOpex)}/year`} detail="Diesel, maintenance and lifecycle allowance" />
          <MetricCard label="LCOE" value={`${money(bomBackedLcoe)}/kWh`} detail="BOM-backed energy cost" tone="blue" />
          <MetricCard label="Diesel savings" value={`${money(dieselOnlySavings)}/year`} detail={`${formatNumber(dieselLitresAvoided)} L/year avoided`} tone="green" />
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          <InfoPanel title="CAPEX">
            <InfoRow label="PV" value={money(costBucketAmount(bom, ["PV Generator & Mechanical", "DC Electrical & Roof DC Safety"]))} />
            <InfoRow label="Battery" value={money(costBucketAmount(bom, ["BESS Module"]))} />
            <InfoRow label="Inverter" value={money(costBucketAmount(bom, ["AC Electrical, Power Conversion & Grid Interface"]))} />
            <InfoRow label="Generator" value={money(costBucketAmount(bom, ["Generator Module"]))} />
            <InfoRow label="BOS / EPC" value={money(costBucketAmount(bom, ["Monitoring & Controls", "Engineering, Planning & Project Services", "Commissioning, Testing & Compliance", "Operations & Maintenance"]) + bom.totals.marginAmount + bom.totals.contingencyAmount)} />
            <InfoRow label="Total CAPEX" value={money(bomCapex)} />
            <InfoRow label="Source" value="Active BOM" />
          </InfoPanel>
          <InfoPanel title="OPEX">
            <InfoRow label="Annual OPEX" value={money(financial.annualOpex)} />
            <InfoRow label="Diesel cost" value={money(financial.dieselCost)} />
            <InfoRow label="Fuel escalation" value={`${inputs.fuelEscalationPercent}%/year`} />
            <InfoRow label="Maintenance interval" value={`${formatNumber(inputs.maintenanceIntervalHours)} hours`} />
            <InfoRow label="Battery replacement" value={money(financial.batteryReplacementCost)} />
            <InfoRow label="Diesel consumption" value={`${formatNumber(dispatch.dieselLitres)} L/year`} />
          </InfoPanel>
        </div>

        <div className="grid gap-5 xl:grid-cols-3">
          <InfoPanel title="Economic Metrics">
            <InfoRow label="BOM-backed LCOE" value={`${money(bomBackedLcoe)}/kWh`} />
            <InfoRow label="NPC proxy" value={money(bomCapex + financial.annualOpex * project.financial.projectLifetimeYears + financial.batteryReplacementCost)} />
            <InfoRow label="Required tariff" value={`${money(bomBackedRequiredTariff)}/kWh`} />
            <InfoRow label="Payback" value={`${Number(bomBackedPayback.toFixed(1))} years`} />
            <InfoRow label="Diesel avoided" value={`${formatNumber(dieselLitresAvoided)} L/year`} />
          </InfoPanel>
          <InfoPanel title="Diesel Baseline Comparison">
            <InfoRow label="Diesel-only annual cost" value={`${money(dieselOnlyAnnualCost)}/year`} />
            <InfoRow label="Off-grid annual cost" value={`${money(financial.annualOpex)}/year`} />
            <InfoRow label="Annual savings" value={`${money(dieselOnlySavings)}/year`} />
            <InfoRow label="Diesel avoided" value={`${formatNumber(dieselLitresAvoided)} L/year`} />
          </InfoPanel>
          <ChartCard title="Cost Breakdown"><EnergyFlowChart data={costBreakdown} /></ChartCard>
        </div>
      </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "bom"}>
        <ProfessionalBomTable bom={bom} title="Off-grid bill of materials" />
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "energy"}>
      <section id="energy" className="grid gap-4">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <MetricCard label="Annual load" value={`${formatNumber(load.annualEnergyDemandKwh)} kWh`} detail={`${formatNumber(load.dailyEnergyKwh)} kWh/day`} />
          <MetricCard label="PV generation" value={`${formatNumber(sizing.pvAnnualGenerationKwh)} kWh`} detail={`${sizing.peakSunHours} h/day solar basis`} tone="green" />
          <MetricCard label="Battery throughput" value={`${formatNumber(dispatch.batteryServedKwh)} kWh`} detail={`${sizing.batteryCyclesPerYear} cycles/year`} tone="blue" />
          <MetricCard label="Generator generation" value={`${formatNumber(dispatch.generatorKwh)} kWh`} detail={`${formatNumber(dispatch.dieselLitres)} L/year`} tone="gold" />
          <MetricCard label="Unserved load" value={`${formatNumber(dispatch.unmetLoadKwh)} kWh`} detail={`${dispatch.reliability}% reliability`} tone={dispatch.unmetLoadKwh > 0 ? "gold" : "green"} />
        </div>
        <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
          <ChartCard title="Monthly Energy"><OffGridMonthlyEnergyChart data={monthlyPerformance} /></ChartCard>
          <ChartCard title="Energy Mix"><EnergyFlowChart data={energyMixData} /></ChartCard>
        </div>
        <InfoPanel title="Annual Summary">
          <InfoRow label="Annual load" value={`${formatNumber(load.annualEnergyDemandKwh)} kWh/year`} />
          <InfoRow label="PV generation" value={`${formatNumber(sizing.pvAnnualGenerationKwh)} kWh/year`} />
          <InfoRow label="Battery throughput" value={`${formatNumber(dispatch.batteryServedKwh)} kWh/year`} />
          <InfoRow label="Generator generation" value={`${formatNumber(dispatch.generatorKwh)} kWh/year`} />
          <InfoRow label="Diesel litres" value={`${formatNumber(dispatch.dieselLitres)} L/year`} />
          <InfoRow label="Curtailment" value={`${formatNumber(dispatch.curtailedKwh)} kWh/year`} />
          <InfoRow label="Unserved load" value={`${formatNumber(dispatch.unmetLoadKwh)} kWh/year`} />
          <InfoRow label="Renewable fraction" value={`${dispatch.renewableFraction}%`} />
        </InfoPanel>
        <ChartCard title="Daily Load Profile"><LoadProfileChart data={load.profile24h} /></ChartCard>
      </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "warnings"}>
      <section id="warnings" className="grid gap-5">
        <section className="border border-line bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-juneko-green">Validation Overview</div>
              <h2 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink">Off-grid design readiness</h2>
              <p className="mt-2 max-w-3xl text-[13px] leading-[1.6] text-muted">
                Engineering checks for reliability, battery duty, generator operation and critical-load coverage before the system is approved.
              </p>
            </div>
            <div className="grid min-w-[420px] gap-3 sm:grid-cols-4">
              <ValidationKpi label="Passed" value={validationPassCount} tone="pass" />
              <ValidationKpi label="Watch" value={validationWatchCount} tone="watch" />
              <ValidationKpi label="Critical" value={validationCriticalCount} tone="critical" />
              <ValidationKpi label="Reliability" value={`${dispatch.reliability}%`} tone={dispatch.reliability >= inputs.targetReliability ? "pass" : "watch"} />
            </div>
          </div>
        </section>

        <div className="grid gap-5 xl:grid-cols-[1.45fr_0.55fr]">
          <div className="grid gap-4 xl:grid-cols-2">
            {validationGroups.map((group) => <OffGridWarningPanel key={group.title} group={group} />)}
          </div>
          <section className="border border-line bg-white p-5 shadow-sm">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-juneko-green">Engineering Interpretation</div>
            <h3 className="mt-1 text-[16px] font-medium leading-[1.2] text-ink">Approval focus</h3>
            <div className="mt-4 grid gap-3 text-[13px] leading-[1.6] text-muted">
              <p>
                Reliability is the primary off-grid approval gate. If reliability or unmet load moves into watch status, increase autonomy, PV reserve or generator support before issuing a final design.
              </p>
              <p>
                Battery cycle duty and generator runtime show whether the system is merely sized or actually operable over its lifecycle.
              </p>
              <p>
                Critical-load coverage should remain clean before customer approval, especially for clinics, telecom, refrigeration and productive-use loads.
              </p>
            </div>
            <div className="mt-5 border-t border-line pt-4">
              <InfoRow label="Unmet load" value={`${formatNumber(dispatch.unmetLoadKwh)} kWh/year`} />
              <InfoRow label="Allowed unmet load" value={`${formatNumber(allowedUnmetLoadKwh)} kWh/year`} />
              <InfoRow label="Generator runtime" value={`${formatNumber(sizing.dieselRuntimeHoursPerYear)} h/year`} />
              <InfoRow label="Battery cycles" value={`${sizing.batteryCyclesPerYear}/year`} />
            </div>
          </section>
        </div>
      </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "report"}>
      <section id="report" className="grid gap-5 border border-line bg-white p-5 shadow-sm">
        <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
          <section className="border border-line bg-[#f7faf8] p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-juneko-green">Recommended Off-grid System</div>
            <h2 className="mt-2 text-[22px] font-medium leading-[1.2] text-ink">
              {sizing.pvKwp} kWp PV + {sizing.batteryNominalKwh} kWh storage
            </h2>
            <p className="mt-3 max-w-3xl text-[13px] leading-[1.6] text-muted">
              Recommended standalone system for {project.setup.community}: {sizing.pvKwp} kWp PV, {sizing.batteryNominalKwh} kWh battery,
              {sizing.inverterKw} kW inverter and {sizing.generatorKva} kVA optional generator. The design targets {inputs.targetReliability}% reliability,
              {autonomyHours} hours of autonomy and {dispatch.renewableFraction}% renewable fraction.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-4">
              <ReportHeroMetric label="Reliability" value={`${dispatch.reliability}%`} />
              <ReportHeroMetric label="LCOE" value={`${money(bomBackedLcoe)}/kWh`} />
              <ReportHeroMetric label="Unmet Load" value={`${formatNumber(dispatch.unmetLoadKwh)} kWh/yr`} />
              <ReportHeroMetric label="Runtime" value={`${formatNumber(sizing.dieselRuntimeHoursPerYear)} h/yr`} />
            </div>
          </section>

          <section className="border border-line bg-white p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Decision Summary</div>
            <div className="mt-4 grid gap-3">
              <DecisionItem status={dispatch.reliability >= inputs.targetReliability ? "Pass" : "Watch"} text="Recommended system meets the reliability target." />
              <DecisionItem status={dispatch.unmetLoadKwh <= allowedUnmetLoadKwh ? "Pass" : "Watch"} text="Unmet load remains within the approved design allowance." />
              <DecisionItem status={sizing.dieselRuntimeHoursPerYear <= inputs.generatorMaximumRuntimeHoursYear ? "Pass" : "Watch"} text="Generator support is within the operating runtime limit." />
              <DecisionItem status="Pass" text="LCOE estimate is backed by the active BOM and dispatch result." />
            </div>
          </section>
        </div>

        <div className="grid gap-5 xl:grid-cols-3">
          <InfoPanel title="System Sizing">
            <InfoRow label="PV" value={`${sizing.pvKwp} kWp`} />
            <InfoRow label="Battery" value={`${sizing.batteryNominalKwh} kWh`} />
            <InfoRow label="Generator" value={`${sizing.generatorKva} kVA`} />
            <InfoRow label="Inverter" value={`${sizing.inverterKw} kW`} />
          </InfoPanel>
          <InfoPanel title="Reliability & Autonomy">
            <InfoRow label="Reliability" value={`${dispatch.reliability}%`} />
            <InfoRow label="Autonomy" value={`${autonomyHours} hours`} />
            <InfoRow label="Renewable fraction" value={`${dispatch.renewableFraction}%`} />
            <InfoRow label="Unmet load" value={`${formatNumber(dispatch.unmetLoadKwh)} kWh/year`} />
            <InfoRow label="Critical load coverage" value={dispatch.unmetLoadKwh <= load.criticalLoadKwh * 365 * 0.01 ? "Covered" : "Review"} />
          </InfoPanel>
          <InfoPanel title="Cost & Operations">
            <InfoRow label="LCOE" value={`${money(bomBackedLcoe)}/kWh`} />
            <InfoRow label="BOM CAPEX" value={money(bomCapex)} />
            <InfoRow label="Generator runtime" value={`${formatNumber(sizing.dieselRuntimeHoursPerYear)} h/year`} />
            <InfoRow label="Diesel consumption" value={`${formatNumber(dispatch.dieselLitres)} L/year`} />
            <InfoRow label="Diesel-only savings" value={`${money(dieselOnlySavings)}/year`} />
          </InfoPanel>
        </div>

        <section className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Report Outputs</div>
            <div className="mt-1 text-[13px] leading-[1.6] text-muted">Export the current off-grid sizing snapshot or jump back to the technical sections.</div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => window.print()} className="border border-juneko-green bg-juneko-green px-4 py-2 text-[13px] font-medium text-white shadow-sm hover:bg-juneko-green/90">Export PDF</button>
            <button type="button" onClick={exportReportCsv} className="border border-line bg-white px-4 py-2 text-[13px] font-medium text-ink shadow-sm hover:bg-[#f7f9f7]">Export Excel</button>
            <button type="button" onClick={() => setActiveTab("sizing")} className="border border-line bg-white px-4 py-2 text-[13px] font-medium text-ink shadow-sm hover:bg-[#f7f9f7]">Technical Report</button>
            <button type="button" onClick={() => setActiveTab("report")} className="border border-line bg-white px-4 py-2 text-[13px] font-medium text-ink shadow-sm hover:bg-[#f7f9f7]">Executive Summary</button>
          </div>
        </section>
      </section>
      </WorkbenchTabPanel>
    </ScenarioWorkbench>
  );
}

function buildOffGridAlternatives(
  sizing: ReturnType<typeof runOffGridScenarioEngine>["sizing"],
  financial: ReturnType<typeof runOffGridScenarioEngine>["financial"],
  dispatch: ReturnType<typeof runOffGridScenarioEngine>["dispatch"]
) {
  const options = [
    { name: "Lowest CAPEX", pv: 0.86, battery: 0.72, generator: 1.12, autonomy: 0.75, lcoe: 0.9 },
    { name: "Balanced", pv: 1, battery: 1, generator: 1, autonomy: 1, lcoe: 1 },
    { name: "Highest Renewable", pv: 1.18, battery: 1.35, generator: 0.92, autonomy: 1.45, lcoe: 1.14 }
  ];

  return options.map((option) => ({
    name: option.name,
    pv: `${formatNumber(sizing.pvKwp * option.pv)} kWp`,
    battery: `${formatNumber(sizing.batteryNominalKwh * option.battery)} kWh`,
    generator: `${formatNumber(sizing.generatorKva * option.generator)} kVA`,
    autonomy: `${formatNumber((sizing.batteryUsableKwh / Math.max(dispatch.generatorKwh / 365, 1)) * option.autonomy)} h proxy`,
    lcoe: `${money(financial.lcoe * option.lcoe)}/kWh`
  }));
}

function buildOffGridReliabilityRows({
  sizing,
  dispatch,
  bomCapex,
  lcoe,
  annualLoadKwh
}: {
  sizing: ReturnType<typeof runOffGridScenarioEngine>["sizing"];
  dispatch: ReturnType<typeof runOffGridScenarioEngine>["dispatch"];
  bomCapex: number;
  lcoe: number;
  annualLoadKwh: number;
}) {
  const dailyLoad = Math.max(annualLoadKwh / 365, 1);

  return reliabilityTargets.map((target) => {
    const delta = target - 98;
    const pvFactor = Math.max(0.72, 1 + delta * 0.07);
    const batteryFactor = Math.max(0.55, 1 + delta * 0.16);
    const generatorFactor = Math.max(0.72, 1 - delta * 0.035);
    const capexFactor = 0.35 * pvFactor + 0.43 * batteryFactor + 0.12 * generatorFactor + 0.1;
    const autonomyHours = (sizing.batteryUsableKwh * batteryFactor / dailyLoad) * 24;
    const dieselFactor = Math.max(0.25, 1 - delta * 0.1);
    const unmetFactor = target >= 99.5 ? 0.18 : target >= 99 ? 0.35 : target >= 98 ? 1 : 1.9;

    return {
      target,
      pvKwp: sizing.pvKwp * pvFactor,
      batteryKwh: sizing.batteryNominalKwh * batteryFactor,
      generatorKva: sizing.generatorKva * generatorFactor,
      autonomyHours,
      lcoe: lcoe * capexFactor,
      capex: bomCapex * capexFactor,
      dieselLitres: dispatch.dieselLitres * dieselFactor,
      unmetLoadKwh: dispatch.unmetLoadKwh * unmetFactor
    };
  });
}

function OffGridReliabilityTable({ rows, selectedTarget }: { rows: ReturnType<typeof buildOffGridReliabilityRows>; selectedTarget: number }) {
  return (
    <div className="overflow-auto">
      <table className="w-full min-w-[760px] text-left text-[13px]">
        <thead className="border-y border-line bg-[#f7f9f7] text-[11px] uppercase tracking-[0.06em] text-muted">
          <tr>{["Reliability", "PV", "Battery", "Generator", "Autonomy", "LCOE", "Unmet Load"].map((head) => <th key={head} className="px-3 py-2 font-medium">{head}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.target} className={["border-b border-line last:border-0", row.target === selectedTarget ? "bg-emerald-50/70" : ""].join(" ")}>
              <td className="px-3 py-3 font-medium text-juneko-green">{formatOne(row.target)}%</td>
              <td className="px-3 py-3">{formatNumber(row.pvKwp)} kWp</td>
              <td className="px-3 py-3">{formatNumber(row.batteryKwh)} kWh</td>
              <td className="px-3 py-3">{formatNumber(row.generatorKva)} kVA</td>
              <td className="px-3 py-3">{formatOne(row.autonomyHours)} h</td>
              <td className="px-3 py-3">{money(row.lcoe)}/kWh</td>
              <td className="px-3 py-3">{formatNumber(row.unmetLoadKwh)} kWh/yr</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function costBucketAmount(bom: BomResult, sections: Array<BomResult["lines"][number]["section"]>) {
  return bom.lines
    .filter((line) => sections.includes(line.section))
    .reduce((sum, line) => sum + line.quantity * line.unitCost, 0);
}

function ReportHeroMetric({ label, value }: { label: string; value: string }) {
  return (
    <article className="border border-line bg-white p-3">
      <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">{label}</div>
      <div className="mt-1 font-mono text-[18px] font-medium leading-[1.2] tabular-nums text-ink">{value}</div>
    </article>
  );
}

function DecisionItem({ status, text }: { status: ValidationStatus; text: string }) {
  return (
    <div className="flex items-start gap-3 border-b border-line pb-3 last:border-0 last:pb-0">
      <span className={statusChipClass(status)}>{status}</span>
      <p className="text-[13px] leading-[1.6] text-muted">{text}</p>
    </div>
  );
}

function ValidationKpi({ label, value, tone }: { label: string; value: string | number; tone: "pass" | "watch" | "critical" }) {
  const toneClass = tone === "pass"
    ? "border-emerald-200 bg-emerald-50 text-juneko-green"
    : tone === "watch"
      ? "border-amber-300 bg-amber-50 text-amber-700"
      : "border-red-300 bg-red-50 text-red-700";

  return (
    <article className={`border p-3 ${toneClass}`}>
      <div className="text-[10px] font-semibold uppercase tracking-[0.08em] opacity-80">{label}</div>
      <div className="mt-1 font-mono text-[22px] font-medium leading-[1.2] tabular-nums">{value}</div>
    </article>
  );
}

function OffGridWarningPanel({ group }: { group: ValidationGroup }) {
  const severity = group.checks.some((check) => check.status === "Critical")
    ? "critical"
    : group.checks.some((check) => check.status === "Watch")
      ? "watch"
      : "pass";
  const borderClass = severity === "critical" ? "border-red-300" : severity === "watch" ? "border-amber-300" : "border-line";

  return (
    <section className={`border bg-white p-4 shadow-sm ${borderClass}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[13px] font-medium leading-[1.2] text-ink">{group.title}</h2>
          <div className="mt-1 text-[11px] leading-[1.6] text-muted">{group.summary}</div>
        </div>
        <span className={statusChipClass(severity === "critical" ? "Critical" : severity === "watch" ? "Watch" : "Pass")}>
          {severity === "critical" ? "Critical" : severity === "watch" ? "Watch" : "Pass"}
        </span>
      </div>

      <div className="mt-4 grid gap-3">
        {group.checks.map((check) => (
          <div key={check.label} className="border-t border-line pt-3">
            <div className="flex items-start justify-between gap-3">
              <div className="font-medium text-ink">{check.label}</div>
              <span className={statusChipClass(check.status)}>{check.status}</span>
            </div>
            <p className="mt-1 text-[12px] leading-[1.6] text-muted">{check.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function statusChipClass(status: ValidationStatus) {
  const tone = status === "Pass"
    ? "border-emerald-200 bg-emerald-50 text-juneko-green"
    : status === "Watch"
      ? "border-amber-300 bg-amber-50 text-amber-700"
      : "border-red-300 bg-red-50 text-red-700";

  return `inline-flex shrink-0 border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] ${tone}`;
}

function applyBuilderLoadToInputs(current: OffGridCalculatorInput, payload: ApplianceLoadBuilderPayload): OffGridCalculatorInput {
  const criticalKwhDay = payload.summary.criticalLoadKwh;
  const nonCriticalKwhDay = Math.max(0, payload.summary.dailyEnergyKwh - criticalKwhDay);
  const effectiveSurgeMultiplier = payload.summary.peakDemandKw > 0
    ? Math.max(current.surgeMultiplier, payload.summary.surgeDemandKw / payload.summary.peakDemandKw)
    : current.surgeMultiplier;

  return {
    ...current,
    households: 1,
    householdKwhDay: Number(nonCriticalKwhDay.toFixed(2)),
    productiveKwhDay: 0,
    criticalKwhDay: Number(criticalKwhDay.toFixed(2)),
    surgeMultiplier: Number(effectiveSurgeMultiplier.toFixed(2))
  };
}

function dieselOnlyLitresForLoad(annualLoadKwh: number, fuelConsumption: number) {
  return annualLoadKwh * fuelConsumption;
}

function buildOffGridCostBreakdown(bom: BomResult) {
  const sectionTotals = bom.lines.reduce<Record<string, number>>((totals, line) => {
    totals[line.section] = (totals[line.section] ?? 0) + line.quantity * line.unitCost;
    return totals;
  }, {});
  const pv = (sectionTotals["PV Generator & Mechanical"] ?? 0) + (sectionTotals["DC Electrical & Roof DC Safety"] ?? 0);
  const inverter = sectionTotals["AC Electrical, Power Conversion & Grid Interface"] ?? 0;
  const bosEpc =
    (sectionTotals["Monitoring & Controls"] ?? 0) +
    (sectionTotals["Engineering, Planning & Project Services"] ?? 0) +
    (sectionTotals["Commissioning, Testing & Compliance"] ?? 0) +
    (sectionTotals["Operations & Maintenance"] ?? 0) +
    bom.totals.marginAmount +
    bom.totals.contingencyAmount;
  const total = Math.max(bom.totals.total, 1);

  return [
    { name: "PV", value: (pv / total) * 100, color: "#0d6b45" },
    { name: "Battery", value: ((sectionTotals["BESS Module"] ?? 0) / total) * 100, color: "#1769aa" },
    { name: "Inverter", value: (inverter / total) * 100, color: "#7c3aed" },
    { name: "Generator", value: ((sectionTotals["Generator Module"] ?? 0) / total) * 100, color: "#c64a36" },
    { name: "BOS/EPC", value: (bosEpc / total) * 100, color: "#f59e0b" }
  ];
}

function buildMonthlyPerformance(
  annualPvKwh: number,
  annualLoadKwh: number,
  annualGeneratorKwh: number,
  annualCurtailedKwh: number,
  annualUnservedKwh: number
) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const solarShape = [1.06, 1.08, 1.05, 1.01, 0.95, 0.88, 0.84, 0.86, 0.92, 1, 1.06, 1.09];
  const loadShape = [1.02, 1.01, 1.03, 1.04, 1.02, 0.99, 0.98, 0.98, 0.99, 1, 0.97, 0.97];
  const solarTotal = solarShape.reduce((sum, item) => sum + item, 0);
  const loadTotal = loadShape.reduce((sum, item) => sum + item, 0);

  return months.map((month, index) => ({
    month,
    pvGenerationMwh: Number(((annualPvKwh * solarShape[index]) / solarTotal / 1000).toFixed(1)),
    loadMwh: Number(((annualLoadKwh * loadShape[index]) / loadTotal / 1000).toFixed(1)),
    generatorMwh: Number(((annualGeneratorKwh * Math.max(0.75, 1.15 - solarShape[index] * 0.2)) / 12 / 1000).toFixed(1)),
    curtailedMwh: Number(((annualCurtailedKwh * solarShape[index]) / solarTotal / 1000).toFixed(1)),
    unservedMwh: Number(((annualUnservedKwh * loadShape[index]) / loadTotal / 1000).toFixed(1))
  }));
}

type OffGridMonthlyEnergyPoint = ReturnType<typeof buildMonthlyPerformance>[number];

function OffGridMonthlyEnergyChart({ data }: { data: OffGridMonthlyEnergyPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} unit=" MWh" />
        <Tooltip formatter={(value) => `${Number(value).toFixed(1)} MWh`} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Bar dataKey="pvGenerationMwh" name="PV Generation" fill="#0d6b45" radius={[3, 3, 0, 0]} />
        <Bar dataKey="loadMwh" name="Load" fill="#1769aa" radius={[3, 3, 0, 0]} />
        <Bar dataKey="generatorMwh" name="Generator" fill="#c64a36" radius={[3, 3, 0, 0]} />
        <Bar dataKey="curtailedMwh" name="Curtailed PV" fill="#f59e0b" radius={[3, 3, 0, 0]} />
        <Bar dataKey="unservedMwh" name="Unserved Load" fill="#111827" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
