"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { ChartCard } from "@/components/ChartCard";
import { CapexBreakdownChart } from "@/components/CapexBreakdownChart";
import { EnergyFlowChart } from "@/components/EnergyFlowChart";
import { MetricCard } from "@/components/MetricCard";
import { MonthlyPerformanceChart } from "@/components/MonthlyPerformanceChart";
import { BatterySocChart } from "@/components/charts/BatterySocChart";
import { DispatchStackChart } from "@/components/charts/DispatchStackChart";
import { GeneratorRuntimeChart } from "@/components/charts/GeneratorRuntimeChart";
import { ApplianceLoadBuilder, type ApplianceLoadBuilderPayload } from "@/components/scenarios/ApplianceLoadBuilder";
import { ProfessionalBomTable } from "@/components/scenarios/ProfessionalBomTable";
import { ScenarioWorkbench, WorkbenchTabPanel } from "@/components/scenarios/ScenarioWorkbench";
import { InfoPanel, InfoRow, InputPanel, NumberInput, SelectInput, ToggleInput } from "@/components/scenarios/WorkbenchPrimitives";
import { createHybridBom, type BomResult } from "@/lib/engines/bomEngine";
import { buildHybridProject, defaultHybridInput, runHybridProjectScenarioEngine, type HybridInput } from "@/lib/engines/scenarios/hybrid";
import { getSolarProfile, states as nigeriaStates } from "@/lib/solar/nigeriaSolarDatabase";
import type { BatteryChemistry, DispatchResult, FinancialResult, LoadSummary, SizingResult } from "@/lib/types";

const formatNumber = (value: number) => Math.round(value).toLocaleString("en-NG");
const formatOne = (value: number) => (Math.round(value * 10) / 10).toLocaleString("en-NG");
const money = (value: number) => `NGN ${formatNumber(value)}`;

const workbenchTabs = [
  { id: "inputs", label: "Inputs" },
  { id: "sizing", label: "Sizing" },
  { id: "dispatch", label: "Dispatch" },
  { id: "energy", label: "Energy" },
  { id: "financials", label: "Financials" },
  { id: "optimization", label: "Optimization" },
  { id: "bom", label: "BOM" },
  { id: "warnings", label: "Warnings" },
  { id: "report", label: "Report" }
];

const optimizationGoals = [
  "Lowest CAPEX",
  "Lowest Diesel Use",
  "Highest Reliability",
  "Fastest Payback",
  "Maximum Renewable Fraction",
  "Balanced Design"
] as const;

const dispatchStrategyOptions: Array<{ value: HybridInput["dispatchStrategy"]; label: string }> = [
  { value: "pv-first", label: "PV First" },
  { value: "battery-first", label: "Battery First" },
  { value: "peak-shaving", label: "Peak Shaving" },
  { value: "backup-priority", label: "Backup Priority" },
  { value: "diesel-reduction", label: "Diesel Reduction" }
];

const defaultSolarProfile = getSolarProfile("Kano");
const monthlyEnergyShape = [0.92, 0.96, 1.02, 1.04, 1.01, 0.94, 0.88, 0.86, 0.91, 1, 1.1, 1.16];
const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type HybridPlanningAssumptions = {
  country: string;
  state: string;
  city: string;
  latitude: number;
  longitude: number;
  peakSunHours: number;
  temperatureC: number;
  dayLoadPercent: number;
  nightLoadPercent: number;
  loadGrowthPercent: number;
  criticalLoadPercent: number;
  gridAvailable: boolean;
  demandChargePerKw: number;
  batteryCostPerKwh: number;
  generatorAutoStartSoc: number;
  generatorAutoStopSoc: number;
};

const defaultPlanningAssumptions: HybridPlanningAssumptions = {
  country: "Nigeria",
  state: "Kano",
  city: "Kano",
  latitude: 12.0022,
  longitude: 8.592,
  peakSunHours: defaultSolarProfile.peakSunHours,
  temperatureC: defaultSolarProfile.averageTemperatureC,
  dayLoadPercent: 58,
  nightLoadPercent: 42,
  loadGrowthPercent: 3,
  criticalLoadPercent: 70,
  gridAvailable: true,
  demandChargePerKw: 2500,
  batteryCostPerKwh: 145000,
  generatorAutoStartSoc: 25,
  generatorAutoStopSoc: 85
};

export default function HybridScenarioPage() {
  const [draft, setDraft] = useState<HybridInput>(defaultHybridInput);
  const [inputs, setInputs] = useState<HybridInput>(defaultHybridInput);
  const [planning, setPlanning] = useState<HybridPlanningAssumptions>(defaultPlanningAssumptions);
  const [appliedPlanning, setAppliedPlanning] = useState<HybridPlanningAssumptions>(defaultPlanningAssumptions);
  const [activeTab, setActiveTab] = useState("inputs");
  const [loadSource, setLoadSource] = useState<"annual" | "builder">("annual");
  const [builderPayload, setBuilderPayload] = useState<ApplianceLoadBuilderPayload | null>(null);
  const [optimizationGoal, setOptimizationGoal] = useState<(typeof optimizationGoals)[number]>("Balanced Design");
  const [bomResetKey, setBomResetKey] = useState(0);
  const activeProject = buildHybridProjectFromPlanning(inputs, appliedPlanning);
  const result = runHybridProjectScenarioEngine(activeProject, inputs);
  const { project, load, sizing, dispatch, financial, optimization } = result;
  const { annualSavings, dieselSavings, gridReductionPercent, selfConsumption, selfSufficiency, gridOnlyCost, dieselOnlyCost, hybridEnergyCost } = result;
  const bom = createHybridBom(project, sizing);

  function updateNumber(name: keyof HybridInput, value: string) {
    setDraft((current) => ({ ...current, [name]: Number(value) }));
  }

  function updateBoolean(name: keyof HybridInput, checked: boolean) {
    setDraft((current) => ({ ...current, [name]: checked }));
  }

  function updateSelect<T extends keyof HybridInput>(name: T, value: HybridInput[T]) {
    setDraft((current) => ({ ...current, [name]: value }));
  }

  function updatePlanningNumber(name: keyof HybridPlanningAssumptions, value: string) {
    setPlanning((current) => ({ ...current, [name]: Number(value) }));
  }

  function updatePlanningText(name: keyof HybridPlanningAssumptions, value: string) {
    setPlanning((current) => ({ ...current, [name]: value }));
  }

  function updateState(value: string) {
    const profile = getSolarProfile(value);
    setPlanning((current) => ({
      ...current,
      state: value,
      city: current.city === current.state ? value : current.city,
      peakSunHours: profile.peakSunHours,
      temperatureC: profile.averageTemperatureC
    }));
  }

  function updatePlanningBoolean(name: keyof HybridPlanningAssumptions, checked: boolean) {
    setPlanning((current) => ({ ...current, [name]: checked }));
  }

  function updateDispatchStrategy(value: string) {
    const dispatchStrategy = value as HybridInput["dispatchStrategy"];
    setDraft((current) => ({ ...current, dispatchStrategy }));
    setInputs((current) => ({ ...current, dispatchStrategy }));
  }

  function calculate(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const effectiveInputs = {
      ...draft,
      performanceRatio: planning.peakSunHours > 0 ? draft.performanceRatio : defaultHybridInput.performanceRatio
    };
    setInputs(effectiveInputs);
    setAppliedPlanning(planning);
    setActiveTab("sizing");
  }

  function resetCalculator() {
    setDraft(defaultHybridInput);
    setInputs(defaultHybridInput);
    setPlanning(defaultPlanningAssumptions);
    setAppliedPlanning(defaultPlanningAssumptions);
    setLoadSource("annual");
    setBuilderPayload(null);
    setOptimizationGoal("Balanced Design");
    setBomResetKey((current) => current + 1);
    setActiveTab("inputs");
  }

  function syncBuilderLoad(payload: ApplianceLoadBuilderPayload) {
    setBuilderPayload(payload);
    if (loadSource !== "builder") {
      return;
    }
    setDraft((current) => ({
      ...current,
      dailyLoadKwh: payload.summary.dailyEnergyKwh,
      peakLoadKw: payload.summary.peakDemandKw
    }));
  }

  function updateLoadSource(value: string) {
    const nextSource = value as "annual" | "builder";
    setLoadSource(nextSource);
    if (nextSource === "builder" && builderPayload) {
      setDraft((current) => ({
        ...current,
        dailyLoadKwh: builderPayload.summary.dailyEnergyKwh,
        peakLoadKw: builderPayload.summary.peakDemandKw
      }));
    }
  }

  const alternativeDesigns = buildAlternativeDesigns(sizing.pvKwp, sizing.batteryNominalKwh, sizing.inverterKw, sizing.generatorKva, financial.paybackYears);
  const dayLoadKwh = draft.dailyLoadKwh * (planning.dayLoadPercent / 100);
  const nightLoadKwh = draft.dailyLoadKwh * (planning.nightLoadPercent / 100);
  const criticalLoadKwh = draft.dailyLoadKwh * (planning.criticalLoadPercent / 100);
  const peakShavingPercent = Math.max(0, Math.min(100, (1 - inputs.importLimitKw / Math.max(inputs.peakLoadKw, 1)) * 100));
  const dieselReductionPercent = dieselOnlyCost > 0 ? Math.max(0, Math.min(100, (dieselSavings / dieselOnlyCost) * 100)) : 0;
  const generatorRuntimeHoursPerDay = dispatch.hourly.filter((point) => (point.generatorKw ?? 0) > 0).length;
  const generatorStartsPerDay = dispatch.hourly.reduce((starts, point, index, hourly) => {
    const running = (point.generatorKw ?? 0) > 0;
    const wasRunning = index > 0 ? (hourly[index - 1].generatorKw ?? 0) > 0 : false;
    return starts + (running && !wasRunning ? 1 : 0);
  }, 0);
  const energyMixTotal = Math.max(dispatch.pvServedKwh + dispatch.batteryServedKwh + dispatch.gridImportKwh + dispatch.generatorKwh, 1);
  const energyMixData = [
    { name: "PV", value: (dispatch.pvServedKwh / energyMixTotal) * 100, color: "#0d6b45" },
    { name: "Battery", value: (dispatch.batteryServedKwh / energyMixTotal) * 100, color: "#1769aa" },
    { name: "Grid", value: (dispatch.gridImportKwh / energyMixTotal) * 100, color: "#64748b" },
    { name: "Generator", value: (dispatch.generatorKwh / energyMixTotal) * 100, color: "#c64a36" }
  ];
  const monthlyShapeTotal = monthlyEnergyShape.reduce((sum, value) => sum + value, 0);
  const monthlyEnergyData = monthlyEnergyShape.map((shape, index) => ({
    month: monthLabels[index],
    pvGenerationMwh: (sizing.pvAnnualGenerationKwh * (shape / monthlyShapeTotal)) / 1000,
    loadMwh: (load.annualEnergyDemandKwh * (shape / monthlyShapeTotal)) / 1000,
    gridImportMwh: (dispatch.gridImportKwh * (shape / monthlyShapeTotal)) / 1000,
    generatorMwh: (dispatch.generatorKwh * (shape / monthlyShapeTotal)) / 1000
  }));
  const annualEnergyRows = [
    { label: "Annual load", value: `${formatNumber(load.annualEnergyDemandKwh)} kWh/year` },
    { label: "PV generation", value: `${formatNumber(sizing.pvAnnualGenerationKwh)} kWh/year` },
    { label: "Battery throughput", value: `${formatNumber(dispatch.batteryServedKwh)} kWh/year` },
    { label: "Grid import", value: `${formatNumber(dispatch.gridImportKwh)} kWh/year` },
    { label: "Diesel generation", value: `${formatNumber(dispatch.generatorKwh)} kWh/year` }
  ];
  const beforeHybridTotalCost = gridOnlyCost + dieselOnlyCost;
  const afterHybridGridCost = dispatch.gridImportKwh * inputs.gridTariffPerKwh;
  const afterHybridDieselCost = financial.dieselCost;
  const afterHybridOmCost = Math.max(0, financial.annualOpex - financial.dieselCost);
  const afterHybridOperatingCost = afterHybridGridCost + afterHybridDieselCost + afterHybridOmCost;
  const bomCapex = bom.totals.total;
  const bomBackedPayback = annualSavings > 0 ? bomCapex / annualSavings : financial.paybackYears;
  const bomBackedLcoe = (bomCapex + afterHybridOperatingCost * project.financial.projectLifetimeYears + financial.batteryReplacementCost) / Math.max(load.annualEnergyDemandKwh * project.financial.projectLifetimeYears, 1);
  const bomCostBreakdown = buildBomCostBreakdown(bom);
  const bomCostRows = bomCostBreakdown.map((item) => [
    item.name,
    money(item.value),
    `${formatOne((item.value / Math.max(bomCapex, 1)) * 100)}%`
  ]);
  const hybridOptimizationOptions = buildHybridOptimizationMatrix({
    pvKwp: sizing.pvKwp,
    batteryKwh: sizing.batteryNominalKwh,
    generatorKva: sizing.generatorKva,
    baseCapex: bomCapex,
    baseLcoe: bomBackedLcoe,
    basePayback: bomBackedPayback,
    baseIrr: financial.irr,
    renewableFraction: sizing.renewableFraction,
    dieselLitres: dispatch.dieselLitres,
    annualLoadKwh: load.annualEnergyDemandKwh,
    fuelConsumption: inputs.fuelConsumption
  });
  const recommendedOptimizationGoal = recommendationGoalForOptimization(optimizationGoal);
  const recommendedOptimization = hybridOptimizationOptions.find((row) => row.goal === recommendedOptimizationGoal) ?? hybridOptimizationOptions[1];
  const hybridOptimizationRows = hybridOptimizationOptions.map((row) => ({
    recommended: row.goal === recommendedOptimization.goal,
    cells: [
      row.goal,
      `${formatNumber(row.pvKwp)} kWp`,
      `${formatNumber(row.batteryKwh)} kWh`,
      `${formatNumber(row.generatorKva)} kVA`,
      `${formatOne(row.renewableFraction)}%`,
      `${formatNumber(row.dieselLitres)} L/yr`,
      money(row.capex),
      `${money(row.lcoe)}/kWh`,
      `${formatOne(row.payback)} yrs`,
      `${formatOne(row.irr)}%`
    ]
  }));
  const hybridSensitivityRows = buildHybridSensitivityRows({
    dieselPrice: inputs.dieselPricePerLitre,
    batteryCost: planning.batteryCostPerKwh,
    gridTariff: inputs.gridTariffPerKwh,
    loadGrowth: planning.loadGrowthPercent,
    baseIrr: financial.irr,
    basePayback: bomBackedPayback,
    baseLcoe: bomBackedLcoe
  }).map((row) => [
    row.driver,
    row.baseline,
    row.case,
    `${formatOne(row.irr)}%`,
    `${formatOne(row.payback)} yrs`,
    `${money(row.lcoe)}/kWh`,
    row.note
  ]);
  const hybridWarningGroups = buildHybridWarningGroups({
    inputs,
    load,
    sizing,
    dispatch,
    financial,
    bomBackedPayback,
    bomBackedLcoe,
    generatorRuntimeHoursPerDay,
    generatorStartsPerDay
  });

  return (
    <ScenarioWorkbench
      scenario="hybrid"
      badge="Hybrid"
      mode="PV + BESS + Grid + Diesel"
      title="Hybrid system sizing workbench"
      description="Battery dispatch, weak-grid support, diesel reduction and backup reliability."
      statusTitle="Current hybrid case"
      status={[
        { label: "Daily energy", value: `${formatNumber(inputs.dailyLoadKwh)} kWh/day` },
        { label: "Grid availability", value: `${inputs.gridHoursPerDay} h/day` },
        { label: "Backup autonomy", value: `${inputs.backupHours} hours` },
        { label: "Optimization goal", value: optimizationGoal }
      ]}
      tabs={workbenchTabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      actions={
        <div className="flex gap-2">
          <button type="button" onClick={resetCalculator} className="h-8 rounded-md border border-line bg-white px-3 text-[12px] font-medium text-ink shadow-sm">Reset</button>
          <button type="button" onClick={() => calculate()} className="h-8 rounded-md border border-juneko-green bg-juneko-green px-3 text-[12px] font-medium text-white shadow-sm">Calculate</button>
        </div>
      }
    >
      <WorkbenchTabPanel active={activeTab === "inputs"}>
        <form onSubmit={calculate} className="grid gap-4 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader
            eyebrow="Inputs"
            title="Load, grid, PV, battery, generator and dispatch assumptions"
            description="Hybrid sizing depends on the load source, grid availability, storage autonomy, generator support and dispatch objective."
          />

          <InputSection title="A. Site & Solar Resource">
            <section className="grid gap-4 xl:grid-cols-4">
              <InputPanel title="Location">
                <SelectInput label="Country" value={planning.country} onChange={(value) => updatePlanningText("country", value)}>
                  <option value="Nigeria">Nigeria</option>
                </SelectInput>
                <SelectInput label="State" value={planning.state} onChange={updateState}>
                  {nigeriaStates.map((state) => <option key={state} value={state}>{state === "FCT" ? "FCT / Abuja" : state}</option>)}
                </SelectInput>
                <TextInput label="City" value={planning.city} onChange={(value) => updatePlanningText("city", value)} />
              </InputPanel>
              <InputPanel title="Coordinates">
                <NumberInput label="Latitude" step="0.0001" value={planning.latitude} onChange={(value) => updatePlanningNumber("latitude", value)} />
                <NumberInput label="Longitude" step="0.0001" value={planning.longitude} onChange={(value) => updatePlanningNumber("longitude", value)} />
              </InputPanel>
              <InputPanel title="Solar Resource">
                <NumberInput label="Peak sun hours" unit="h/day" step="0.1" value={planning.peakSunHours} onChange={(value) => updatePlanningNumber("peakSunHours", value)} />
                <NumberInput label="Temperature" unit="deg C" step="0.1" value={planning.temperatureC} onChange={(value) => updatePlanningNumber("temperatureC", value)} />
                <NumberInput label="Performance ratio" step="0.01" value={draft.performanceRatio} onChange={(value) => updateNumber("performanceRatio", value)} />
              </InputPanel>
              <InfoPanel title="Solar Resource Output">
                <InfoRow label="Site" value={`${planning.city}, ${planning.state}`} />
                <InfoRow label="PSH" value={`${planning.peakSunHours} h/day`} />
                <InfoRow label="Temperature" value={`${planning.temperatureC} deg C`} />
                <InfoRow label="PR" value={String(draft.performanceRatio)} />
                <InfoRow label="Applied after calculate" value={`${appliedPlanning.state}, ${appliedPlanning.peakSunHours} h/day`} />
              </InfoPanel>
            </section>
          </InputSection>

          <InputSection title="B. Load">
            <section className="grid gap-4 xl:grid-cols-3">
              <InputPanel title="Basic Mode">
              <SelectInput label="Load source" value={loadSource} onChange={updateLoadSource}>
                <option value="annual">Manual daily energy</option>
                <option value="builder">Appliance load builder</option>
              </SelectInput>
              <NumberInput label="Daily energy demand" unit="kWh/day" disabled={loadSource === "builder"} value={draft.dailyLoadKwh} onChange={(value) => updateNumber("dailyLoadKwh", value)} />
              <NumberInput label="Peak demand" unit="kW" disabled={loadSource === "builder"} value={draft.peakLoadKw} onChange={(value) => updateNumber("peakLoadKw", value)} />
                <NumberInput label="Day load" unit="%" value={planning.dayLoadPercent} onChange={(value) => updatePlanningNumber("dayLoadPercent", value)} />
                <NumberInput label="Night load" unit="%" value={planning.nightLoadPercent} onChange={(value) => updatePlanningNumber("nightLoadPercent", value)} />
                <NumberInput label="Load growth" unit="%/yr" step="0.1" value={planning.loadGrowthPercent} onChange={(value) => updatePlanningNumber("loadGrowthPercent", value)} />
              </InputPanel>
              <InfoPanel title="Load Outputs">
                <InfoRow label="Daily energy" value={`${formatNumber(draft.dailyLoadKwh)} kWh/day`} />
                <InfoRow label="Peak demand" value={`${formatNumber(draft.peakLoadKw)} kW`} />
                <InfoRow label="Day load" value={`${formatNumber(dayLoadKwh)} kWh/day`} />
                <InfoRow label="Night load" value={`${formatNumber(nightLoadKwh)} kWh/day`} />
                <InfoRow label="Critical load" value={`${formatNumber(criticalLoadKwh)} kWh/day`} />
              </InfoPanel>
              <InputPanel title="Advanced Mode">
                <p className="text-[13px] leading-[1.6] text-muted">Use the appliance load builder below for lights, fans, AC, cold rooms, water pumps, ICT, welding and custom loads.</p>
              </InputPanel>
            </section>
            <ApplianceLoadBuilder
              title="Appliance and productive load builder"
              active={loadSource === "builder"}
              showActiveToggle={false}
              activeNote="Active load source: Appliance load builder. Appliance totals update the hybrid load outputs."
              inactiveNote="Inactive load source: Manual daily energy. Select Appliance load builder above to use this worksheet for sizing."
              onChange={syncBuilderLoad}
            />
          </InputSection>

          <InputSection title="C. Grid">
            <section className="grid gap-4 xl:grid-cols-3">
              <InputPanel title="Grid Availability">
              <ToggleInput label="Grid available" checked={planning.gridAvailable} onChange={(checked) => updatePlanningBoolean("gridAvailable", checked)} />
              <NumberInput label="Grid hours" unit="h/day" value={draft.gridHoursPerDay} onChange={(value) => updateNumber("gridHoursPerDay", value)} />
              <NumberInput label="Import limit" unit="kW" value={draft.importLimitKw} onChange={(value) => updateNumber("importLimitKw", value)} />
              <NumberInput label="Grid tariff" unit="NGN/kWh" value={draft.gridTariffPerKwh} onChange={(value) => updateNumber("gridTariffPerKwh", value)} />
              <NumberInput label="Demand charge" unit="NGN/kW" value={planning.demandChargePerKw} onChange={(value) => updatePlanningNumber("demandChargePerKw", value)} />
              </InputPanel>
              <InputPanel title="Export Control">
              <ToggleInput label="Export allowed" checked={draft.exportAllowed} onChange={(checked) => updateBoolean("exportAllowed", checked)} />
              <NumberInput label="Export tariff" unit="NGN/kWh" value={draft.exportTariffPerKwh} onChange={(value) => updateNumber("exportTariffPerKwh", value)} />
                <ToggleInput label="Zero export" checked={draft.zeroExport} onChange={(checked) => updateBoolean("zeroExport", checked)} />
              </InputPanel>
              <InfoPanel title="Grid Output">
                <InfoRow label="Grid" value={planning.gridAvailable ? `${draft.gridHoursPerDay} h/day` : "Unavailable"} />
                <InfoRow label="Import" value={`${formatNumber(draft.importLimitKw)} kW`} />
                <InfoRow label="Tariff" value={`${formatNumber(draft.gridTariffPerKwh)} NGN/kWh`} />
                <InfoRow label="Export" value={draft.zeroExport ? "Zero export" : draft.exportAllowed ? "Allowed" : "Blocked"} />
              </InfoPanel>
            </section>
          </InputSection>

          <InputSection title="D. Battery">
            <section className="grid gap-4 xl:grid-cols-3">
              <InputPanel title="Chemistry">
                <SelectInput label="Battery chemistry" value={draft.batteryChemistry} onChange={(value) => updateSelect("batteryChemistry", value as BatteryChemistry)}>
                  <option value="lfp">LFP</option>
                  <option value="nmc">NMC</option>
                  <option value="lead-acid">Lead Acid</option>
                </SelectInput>
              </InputPanel>
              <InputPanel title="Battery Design">
                <NumberInput label="DoD" step="0.01" value={draft.depthOfDischarge} onChange={(value) => updateNumber("depthOfDischarge", value)} />
                <NumberInput label="Efficiency" step="0.01" value={draft.batteryEfficiency} onChange={(value) => updateNumber("batteryEfficiency", value)} />
                <NumberInput label="Reserve SOC" step="0.01" value={draft.reserveSoc} onChange={(value) => updateNumber("reserveSoc", value)} />
                <NumberInput label="Backup hours" unit="hours" step="0.5" value={draft.backupHours} onChange={(value) => updateNumber("backupHours", value)} />
                <NumberInput label="Battery cost" unit="NGN/kWh" value={planning.batteryCostPerKwh} onChange={(value) => updatePlanningNumber("batteryCostPerKwh", value)} />
                <NumberInput label="Replacement year" value={draft.batteryReplacementYear} onChange={(value) => updateNumber("batteryReplacementYear", value)} />
                <NumberInput label="C-rate" step="0.05" value={draft.cRate} onChange={(value) => updateNumber("cRate", value)} />
              </InputPanel>
              <InfoPanel title="Battery Output">
                <InfoRow label="Chemistry" value={draft.batteryChemistry.toUpperCase()} />
                <InfoRow label="Backup target" value={`${draft.backupHours} hours`} />
                <InfoRow label="Reserve SOC" value={`${formatOne(draft.reserveSoc * 100)}%`} />
                <InfoRow label="Cost basis" value={`${formatNumber(planning.batteryCostPerKwh)} NGN/kWh`} />
              </InfoPanel>
            </section>
          </InputSection>

          <InputSection title="E. Generator">
            <section className="grid gap-4 xl:grid-cols-3">
              <InputPanel title="Generator">
                <ToggleInput label="Generator enabled" checked={draft.generatorEnabled} onChange={(checked) => updateBoolean("generatorEnabled", checked)} />
                <NumberInput label="Generator size" unit="kVA" value={draft.generatorSizeKva} onChange={(value) => updateNumber("generatorSizeKva", value)} />
                <NumberInput label="Diesel price" unit="NGN/L" value={draft.dieselPricePerLitre} onChange={(value) => updateNumber("dieselPricePerLitre", value)} />
                <NumberInput label="Fuel consumption" unit="L/kWh" step="0.01" value={draft.fuelConsumption} onChange={(value) => updateNumber("fuelConsumption", value)} />
                <NumberInput label="Maintenance cost" unit="NGN/kWh" value={draft.generatorMaintenancePerKwh} onChange={(value) => updateNumber("generatorMaintenancePerKwh", value)} />
                <NumberInput label="Minimum loading" step="0.01" value={draft.generatorMinLoading} onChange={(value) => updateNumber("generatorMinLoading", value)} />
                <NumberInput label="Auto start SOC" unit="%" value={planning.generatorAutoStartSoc} onChange={(value) => updatePlanningNumber("generatorAutoStartSoc", value)} />
                <NumberInput label="Auto stop SOC" unit="%" value={planning.generatorAutoStopSoc} onChange={(value) => updatePlanningNumber("generatorAutoStopSoc", value)} />
              </InputPanel>
              <InfoPanel title="Generator Output">
                <InfoRow label="Enabled" value={draft.generatorEnabled ? "Yes" : "No"} />
                <InfoRow label="Nameplate" value={`${formatNumber(draft.generatorSizeKva)} kVA`} />
                <InfoRow label="Diesel price" value={`${formatNumber(draft.dieselPricePerLitre)} NGN/L`} />
                <InfoRow label="SOC window" value={`${planning.generatorAutoStartSoc}% - ${planning.generatorAutoStopSoc}%`} />
              </InfoPanel>
            </section>
          </InputSection>

          <InputSection title="F. Optimization Goal">
            <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
              <InputPanel title="Goal">
                <SelectInput label="Optimization goal" value={optimizationGoal} onChange={(value) => setOptimizationGoal(value as (typeof optimizationGoals)[number])}>
                  {optimizationGoals.map((goal) => <option key={goal} value={goal}>{goal}</option>)}
                </SelectInput>
                <SelectInput label="Reliability target" value={String(draft.targetReliability)} onChange={(value) => updateSelect("targetReliability", Number(value) as HybridInput["targetReliability"])}>
                  <option value="95">95%</option>
                  <option value="98">98%</option>
                  <option value="99">99%</option>
                </SelectInput>
              </InputPanel>
              <InfoPanel title="Optimization Output">
                <InfoRow label="Goal" value={optimizationGoal} />
                <InfoRow label="Reliability target" value={`${draft.targetReliability}%`} />
                <InfoRow label="Engine readiness" value="Ready for sizing calculation" />
              </InfoPanel>
            </section>
          </InputSection>
        </form>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "sizing"}>
        <section className="grid gap-4 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader eyebrow="Sizing" title="A. Recommended System" description="Primary hybrid system recommendation from the active sizing engine." />
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="PV Size" value={`${sizing.pvKwp} kWp`} detail={`${formatNumber(sizing.pvAnnualGenerationKwh)} kWh/year`} tone="green" />
            <MetricCard label="Battery Size" value={`${sizing.batteryNominalKwh} kWh`} detail={`${sizing.batteryUsableKwh} kWh usable`} />
            <MetricCard label="Hybrid Inverter" value={`${sizing.inverterKw} kW`} detail={`Peak demand ${inputs.peakLoadKw} kW`} />
            <MetricCard label="Generator Size" value={`${sizing.generatorKva} kVA`} detail={`${formatNumber(dispatch.dieselLitres)} L/year diesel`} tone="gold" />
          </section>
        </section>

        <section className="grid gap-4 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader eyebrow="Design Alternatives" title="B. Design Alternatives" description="Users should never see only one solution. These options show CAPEX, balanced and renewable-led sizing paths." />
          <InfoPanel title="Hybrid Options">
            <SimpleTable
              columns={["Option", "PV", "Battery", "Inverter", "Generator", "Payback"]}
              rows={alternativeDesigns.map((design) => [design.option, design.pv, design.battery, design.inverter, design.generator, design.payback])}
            />
          </InfoPanel>
        </section>

        <section className="grid gap-4 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader eyebrow="Design Metrics" title="C. Design Metrics" description="Core engineering indicators for autonomy, renewable contribution and reduction of grid or diesel dependence." />
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <MetricCard label="Battery Autonomy" value={`${inputs.backupHours} hrs`} detail={`${formatNumber(sizing.batteryUsableKwh)} kWh usable`} />
            <MetricCard label="Renewable Fraction" value={`${dispatch.renewableFraction}%`} detail="PV and battery contribution" tone="green" />
            <MetricCard label="Peak Shaving" value={`${formatOne(peakShavingPercent)}%`} detail={`${formatNumber(inputs.importLimitKw)} kW import limit`} />
            <MetricCard label="Grid Reduction" value={`${formatOne(gridReductionPercent)}%`} detail={`${formatNumber(dispatch.gridImportKwh)} kWh/year import`} />
            <MetricCard label="Diesel Reduction" value={`${formatOne(dieselReductionPercent)}%`} detail={`${formatNumber(dispatch.dieselLitres)} L/year diesel`} tone="gold" />
          </section>
        </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "dispatch"}>
        <section className="grid gap-5 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader
            eyebrow="Dispatch"
            title="Hybrid dispatch model"
            description="Hybrid-specific operating sequence for PV, battery, grid and generator support over a representative day."
          />
          <section className="grid gap-4 xl:grid-cols-[0.7fr_1.3fr]">
            <InputPanel title="Dispatch Strategy">
              <SelectInput label="Strategy" value={inputs.dispatchStrategy} onChange={updateDispatchStrategy}>
                {dispatchStrategyOptions.map((strategy) => <option key={strategy.value} value={strategy.value}>{strategy.label}</option>)}
              </SelectInput>
              <p className="text-[13px] leading-[1.6] text-muted">
                Changing this strategy recalculates the hourly dispatch order, battery reserve, grid imports and generator runtime.
              </p>
            </InputPanel>
            <InfoPanel title="Dispatch Strategy Summary">
              <InfoRow label="Selected strategy" value={dispatchStrategyLabel(inputs.dispatchStrategy)} />
              <InfoRow label="Optimization goal" value={optimizationGoal} />
              <InfoRow label="Grid import limit" value={`${formatNumber(inputs.importLimitKw)} kW`} />
              <InfoRow label="Generator enabled" value={inputs.generatorEnabled ? "Yes" : "No"} />
            </InfoPanel>
          </section>
        </section>
        <section className="grid gap-5 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader eyebrow="Dispatch Timeline" title="24-hour dispatch timeline" description="Load, PV, battery charge, battery discharge, grid and generator behavior across the day." />
          <ChartCard title="Load, PV, Battery, Grid and Generator"><DispatchStackChart data={dispatch.hourly} /></ChartCard>
          <InfoPanel title="Timeline Channels">
            <SimpleTable
              columns={["Channel", "Meaning"]}
              rows={[
                ["Load", "Demand being served by the hybrid system"],
                ["PV", "Solar production available to serve load or charge battery"],
                ["Battery charge", "Excess PV stored for later backup or evening load"],
                ["Battery discharge", "Stored energy used to serve load"],
                ["Grid", "Grid import used within the import limit and availability window"],
                ["Generator", "Diesel backup when PV, battery and grid cannot serve demand"]
              ]}
            />
          </InfoPanel>
        </section>
        <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="grid gap-4 rounded-md border border-line bg-white p-4 shadow-sm">
            <SectionHeader eyebrow="Battery SOC" title="Battery state of charge" description="0-24 hour SOC trace showing how storage supports the hybrid case." />
            <ChartCard title="Battery SOC"><BatterySocChart data={dispatch.hourly} /></ChartCard>
          </section>
          <section className="grid gap-4 rounded-md border border-line bg-white p-4 shadow-sm">
            <SectionHeader eyebrow="Generator Runtime" title="Generator runtime" description="Diesel backup operating hours and starts from the representative dispatch day." />
            <section className="grid gap-4">
              <MetricCard label="Hours / Day" value={`${generatorRuntimeHoursPerDay} hrs`} detail="Representative day runtime" tone="gold" />
              <MetricCard label="Hours / Year" value={`${formatNumber(generatorRuntimeHoursPerDay * 365)} hrs`} detail={`${formatNumber(dispatch.generatorKwh)} kWh/year`} />
              <MetricCard label="Starts / Day" value={`${generatorStartsPerDay}`} detail={`${formatNumber(dispatch.dieselLitres)} L/year diesel`} />
            </section>
          </section>
        </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "energy"}>
        <section className="grid gap-5 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader eyebrow="Energy" title="Energy flow" description="Explains where the hybrid system energy comes from across PV, battery, grid and generator sources." />
          <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
            <ChartCard title="Energy Mix"><EnergyFlowChart data={energyMixData} /></ChartCard>
            <InfoPanel title="Energy Mix Breakdown">
              <SimpleTable
                columns={["Source", "Share", "Annual Energy"]}
                rows={energyMixData.map((item) => [
                  item.name,
                  `${formatOne(item.value)}%`,
                  item.name === "PV"
                    ? `${formatNumber(dispatch.pvServedKwh)} kWh`
                    : item.name === "Battery"
                      ? `${formatNumber(dispatch.batteryServedKwh)} kWh`
                      : item.name === "Grid"
                        ? `${formatNumber(dispatch.gridImportKwh)} kWh`
                        : `${formatNumber(dispatch.generatorKwh)} kWh`
                ])}
              />
            </InfoPanel>
          </section>
        </section>

        <section className="grid gap-5 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader eyebrow="Monthly Energy" title="Monthly energy profile" description="Monthly PV generation, load, grid import and generator energy for the active dispatch strategy." />
          <ChartCard title="PV Generation, Load, Grid Import and Generator"><MonthlyPerformanceChart data={monthlyEnergyData} /></ChartCard>
        </section>

        <section className="grid gap-5 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader eyebrow="Annual Summary" title="Annual energy summary" description="Annual energy balance from the active hybrid sizing and dispatch result." />
          <InfoPanel title="Annual Energy">
            <SimpleTable columns={["Metric", "Annual Energy"]} rows={annualEnergyRows.map((row) => [row.label, row.value])} />
          </InfoPanel>
        </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "financials"}>
        <section className="grid gap-4 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader
            eyebrow="Financials"
            title="Hybrid economic snapshot"
            description="BOM selections feed CAPEX. Dispatch output feeds grid cost, diesel cost and operating savings."
          />
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <MetricCard label="Annual Savings" value={money(annualSavings)} detail="Against lowest baseline operating cost" tone="green" />
            <MetricCard label="BOM CAPEX" value={money(bomCapex)} detail="Equipment, margin and contingency" />
            <MetricCard label="Payback" value={`${formatOne(bomBackedPayback)} years`} detail="BOM-backed simple payback" />
            <MetricCard label="IRR" value={`${financial.irr}%`} detail="From financial engine" />
            <MetricCard label="LCOE" value={`${money(bomBackedLcoe)}/kWh`} detail="BOM-backed planning estimate" />
          </section>
        </section>
        <section className="grid gap-5 xl:grid-cols-3">
          <InfoPanel title="Before Hybrid">
            <InfoRow label="Grid only cost" value={money(gridOnlyCost)} />
            <InfoRow label="Diesel only cost" value={money(dieselOnlyCost)} />
            <InfoRow label="Total reference cost" value={money(beforeHybridTotalCost)} />
          </InfoPanel>
          <InfoPanel title="After Hybrid">
            <InfoRow label="Grid cost" value={money(afterHybridGridCost)} />
            <InfoRow label="Diesel cost" value={money(afterHybridDieselCost)} />
            <InfoRow label="O&M" value={money(afterHybridOmCost)} />
            <InfoRow label="Operating cost" value={money(afterHybridOperatingCost)} />
          </InfoPanel>
          <InfoPanel title="Savings">
            <InfoRow label="Annual savings" value={money(annualSavings)} />
            <InfoRow label="CAPEX" value={money(bomCapex)} />
            <InfoRow label="Payback" value={`${formatOne(bomBackedPayback)} years`} />
            <InfoRow label="IRR" value={`${financial.irr}%`} />
            <InfoRow label="LCOE" value={`${money(bomBackedLcoe)}/kWh`} />
          </InfoPanel>
        </section>
        <section className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
          <ChartCard title="Cost Breakdown"><CapexBreakdownChart data={bomCostBreakdown} /></ChartCard>
          <InfoPanel title="BOM Cost Basis">
            <SimpleTable columns={["Cost Bucket", "Amount", "Share"]} rows={bomCostRows} />
          </InfoPanel>
        </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "optimization"}>
        <section className="grid gap-5 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader
            eyebrow="Recommended Optimization Result"
            title={`${recommendedOptimization.goal} option selected`}
            description="The selected optimization goal determines the recommended row. Calculate refreshes these options from the current hybrid assumptions."
          />
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <MetricCard label="PV" value={`${formatNumber(recommendedOptimization.pvKwp)} kWp`} detail="Recommended array" tone="green" />
            <MetricCard label="Battery" value={`${formatNumber(recommendedOptimization.batteryKwh)} kWh`} detail="Recommended storage" />
            <MetricCard label="Generator" value={`${formatNumber(recommendedOptimization.generatorKva)} kVA`} detail="Backup capacity" />
            <MetricCard label="Payback" value={`${formatOne(recommendedOptimization.payback)} yrs`} detail={`IRR ${formatOne(recommendedOptimization.irr)}%`} />
            <MetricCard label="LCOE" value={`${money(recommendedOptimization.lcoe)}/kWh`} detail={money(recommendedOptimization.capex)} />
          </section>
          <InfoPanel title="Why This Option Was Selected">
            <InfoRow label="User goal" value={optimizationGoal} />
            <InfoRow label="Recommended row" value={recommendedOptimization.goal} />
            <InfoRow label="Reason" value={recommendationReasonForOptimization(optimizationGoal)} />
          </InfoPanel>
        </section>
        <section className="grid gap-5 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader
            eyebrow="Optimization"
            title="Hybrid optimization matrix"
            description="Multiple design solutions from the active hybrid case. Each option trades CAPEX, storage, diesel dependence and return differently."
          />
          <OptimizationMatrixTable
            columns={["Goal", "PV", "Battery", "Generator", "Renewable", "Diesel", "CAPEX", "LCOE", "Payback", "IRR"]}
            rows={hybridOptimizationRows}
          />
        </section>
        <section className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
          <InfoPanel title="Selected Optimization Goal">
            <InfoRow label="User goal" value={optimizationGoal} />
            <InfoRow label="Optimization score" value={`${optimization.score}/100`} />
            <InfoRow label="Grid import reduction" value={`${formatOne(gridReductionPercent)}%`} />
            <InfoRow label="Diesel savings" value={money(dieselSavings)} />
            <InfoRow label="Engine note" value={optimization.summary} />
          </InfoPanel>
          <InfoPanel title="Sensitivity Analysis">
            <SimpleTable
              columns={["Driver", "Baseline", "Changed Case", "IRR", "Payback", "LCOE", "Interpretation"]}
              rows={hybridSensitivityRows}
            />
          </InfoPanel>
        </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "bom"}>
        <ProfessionalBomTable bom={bom} title="Hybrid bill of materials" resetKey={bomResetKey} />
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "warnings"}>
        <section className="grid gap-5 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader
            eyebrow="Warnings"
            title="Hybrid validation and warning register"
            description="Technical, design and financial checks from the current hybrid sizing, dispatch, BOM and financial result."
          />
          <section className="grid gap-4 md:grid-cols-3">
            <MetricCard label="Technical Checks" value={warningGroupSummary(hybridWarningGroups.technical)} detail="Import, generator and autonomy" tone="green" />
            <MetricCard label="Design Warnings" value={warningGroupSummary(hybridWarningGroups.design)} detail="Cycles, curtailment and reserve checks" tone="gold" />
            <MetricCard label="Financial Warnings" value={warningGroupSummary(hybridWarningGroups.financial)} detail="Payback, IRR and LCOE checks" />
          </section>
        </section>
        <section className="grid gap-5">
          <WarningGroupTable title="Technical Validation" rows={hybridWarningGroups.technical} />
          <WarningGroupTable title="Design Warnings" rows={hybridWarningGroups.design} />
          <WarningGroupTable title="Financial Warnings" rows={hybridWarningGroups.financial} />
        </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "report"}>
        <section className="grid gap-5 rounded-md border border-line bg-white p-4 shadow-sm">
          <SectionHeader eyebrow="Report" title="Hybrid report summary" description="Simple export-ready summary of the active calculated hybrid system." />
          <InfoPanel title="Executive Summary">
            <InfoRow label="Recommended hybrid system" value={`${formatNumber(sizing.pvKwp)} kWp PV + ${formatNumber(sizing.batteryNominalKwh)} kWh BESS + ${formatNumber(sizing.generatorKva)} kVA generator`} />
            <InfoRow label="PV" value={`${formatNumber(sizing.pvKwp)} kWp`} />
            <InfoRow label="Battery" value={`${formatNumber(sizing.batteryNominalKwh)} kWh`} />
            <InfoRow label="Generator" value={`${formatNumber(sizing.generatorKva)} kVA`} />
            <InfoRow label="Renewable fraction" value={`${formatOne(dispatch.renewableFraction)}%`} />
            <InfoRow label="Diesel reduction" value={`${formatOne(dieselReductionPercent)}%`} />
            <InfoRow label="Payback" value={`${formatOne(bomBackedPayback)} years`} />
          </InfoPanel>
        </section>
        <section className="grid gap-5 xl:grid-cols-2">
          <InfoPanel title="Technical Summary">
            <InfoRow label="PV" value={`${formatNumber(sizing.pvKwp)} kWp, ${formatNumber(sizing.pvAnnualGenerationKwh)} kWh/year`} />
            <InfoRow label="Battery" value={`${formatNumber(sizing.batteryNominalKwh)} kWh nominal, ${formatNumber(sizing.batteryUsableKwh)} kWh usable`} />
            <InfoRow label="Generator" value={`${formatNumber(sizing.generatorKva)} kVA, ${formatNumber(dispatch.generatorKwh)} kWh/year dispatch`} />
            <InfoRow label="Dispatch" value={`${dispatchStrategyLabel(inputs.dispatchStrategy)}; ${formatNumber(dispatch.gridImportKwh)} kWh/year grid import`} />
          </InfoPanel>
          <InfoPanel title="Financial Summary">
            <InfoRow label="CAPEX" value={money(bomCapex)} />
            <InfoRow label="IRR" value={`${formatOne(financial.irr)}%`} />
            <InfoRow label="LCOE" value={`${money(bomBackedLcoe)}/kWh`} />
            <InfoRow label="Payback" value={`${formatOne(bomBackedPayback)} years`} />
          </InfoPanel>
        </section>
        <section className="grid gap-3 rounded-md border border-line bg-white p-4 shadow-sm">
          <h3 className="text-[13px] font-medium leading-[1.2] text-ink">Export</h3>
          <div className="flex flex-wrap gap-2">
            {["Export PDF", "Export Excel", "Technical Report", "Executive Summary"].map((label) => (
              <button key={label} type="button" className="rounded-md border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink shadow-sm">{label}</button>
            ))}
          </div>
        </section>
      </WorkbenchTabPanel>
    </ScenarioWorkbench>
  );
}

function InputSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 border-t border-line pt-4 first:border-t-0 first:pt-0">
      <h3 className="text-[13px] font-medium leading-[1.2] text-ink">{title}</h3>
      {children}
    </section>
  );
}

function TextInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-xs font-black uppercase text-muted">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 rounded-md border border-line bg-white px-2 text-sm outline-none transition focus:border-juneko-green"
      />
    </label>
  );
}

function buildHybridProjectFromPlanning(inputs: HybridInput, planning: HybridPlanningAssumptions) {
  const project = buildHybridProject(inputs);
  return {
    ...project,
    setup: {
      ...project.setup,
      country: planning.country,
      state: planning.state,
      community: planning.city,
      latitude: planning.latitude,
      longitude: planning.longitude,
      peakSunHoursOverride: planning.peakSunHours,
      targetReliability: inputs.targetReliability
    },
    technical: {
      ...project.technical,
      performanceRatio: inputs.performanceRatio * (1 - inputs.degradationPercent / 100)
    }
  };
}

function dispatchStrategyLabel(value: HybridInput["dispatchStrategy"]) {
  return dispatchStrategyOptions.find((strategy) => strategy.value === value)?.label ?? value;
}

function SectionHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <div>
      <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">{eyebrow}</div>
      <h2 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink">{title}</h2>
      {description ? <p className="mt-2 max-w-4xl text-[13px] leading-[1.6] text-muted">{description}</p> : null}
    </div>
  );
}

function SimpleTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return (
    <div className="overflow-auto">
      <table className="w-full min-w-[560px] text-left text-[13px]">
        <thead className="border-y border-line bg-[#f7f9f7] uppercase text-muted">
          <tr>{columns.map((column) => <th key={column} className="px-3 py-2 font-medium">{column}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join("-")} className="border-b border-line last:border-0">
              {row.map((cell) => <td key={cell} className="px-3 py-3">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type ValidationStatus = "pass" | "watch" | "critical";

type ValidationRow = {
  check: string;
  status: ValidationStatus;
  metric: string;
  note: string;
};

function WarningGroupTable({ title, rows }: { title: string; rows: ValidationRow[] }) {
  return (
    <section className="grid gap-3 rounded-md border border-line bg-white p-4 shadow-sm">
      <h3 className="text-[13px] font-medium leading-[1.2] text-ink">{title}</h3>
      <div className="overflow-auto">
        <table className="w-full min-w-[820px] text-left text-[13px]">
          <thead className="border-y border-line bg-[#f7f9f7] uppercase text-muted">
            <tr>
              {["Check", "Status", "Source Metric", "Engineering Note"].map((column) => (
                <th key={column} className="px-3 py-2 font-medium">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.check} className="border-b border-line last:border-0">
                <td className="px-3 py-3 font-medium text-ink">{row.check}</td>
                <td className="px-3 py-3"><ValidationPill status={row.status} /></td>
                <td className="px-3 py-3 font-mono tabular-nums">{row.metric}</td>
                <td className="px-3 py-3 text-muted">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ValidationPill({ status }: { status: ValidationStatus }) {
  const label = status === "pass" ? "Pass" : status === "watch" ? "Watch" : "Critical";
  const className = status === "pass"
    ? "border-emerald-200 bg-emerald-50 text-[#0d6b45]"
    : status === "watch"
      ? "border-amber-200 bg-amber-50 text-amber-700"
      : "border-red-200 bg-red-50 text-red-700";
  return <span className={`inline-flex rounded-md border px-2 py-1 text-[11px] font-medium uppercase tracking-[0.06em] ${className}`}>{label}</span>;
}

function warningGroupSummary(rows: ValidationRow[]) {
  const critical = rows.filter((row) => row.status === "critical").length;
  const watch = rows.filter((row) => row.status === "watch").length;
  if (critical) return `${critical} critical`;
  if (watch) return `${watch} watch`;
  return "Pass";
}

function OptimizationMatrixTable({ columns, rows }: { columns: string[]; rows: Array<{ recommended: boolean; cells: string[] }> }) {
  return (
    <div className="overflow-auto">
      <table className="w-full min-w-[920px] text-left text-[13px]">
        <thead className="border-y border-line bg-[#f7f9f7] uppercase text-muted">
          <tr>{columns.map((column) => <th key={column} className="px-3 py-2 font-medium">{column}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.cells.join("-")} className={["border-b border-line last:border-0", row.recommended ? "bg-emerald-50/70" : ""].join(" ")}>
              {row.cells.map((cell, index) => (
                <td key={`${cell}-${index}`} className={["px-3 py-3", row.recommended && index === 0 ? "font-semibold text-[#0d6b45]" : ""].join(" ")}>
                  {index === 0 && row.recommended ? `${cell} (recommended)` : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function buildBomCostBreakdown(bom: BomResult) {
  const buckets = {
    PV: 0,
    Battery: 0,
    Inverter: 0,
    Generator: 0,
    Installation: bom.totals.marginAmount + bom.totals.contingencyAmount
  };

  for (const line of bom.lines) {
    const lineTotal = line.quantity * line.unitCost;
    if (line.section === "PV Generator & Mechanical" || line.section === "DC Electrical & Roof DC Safety") {
      buckets.PV += lineTotal;
    } else if (line.section === "BESS Module") {
      buckets.Battery += lineTotal;
    } else if (line.section === "AC Electrical, Power Conversion & Grid Interface") {
      buckets.Inverter += lineTotal;
    } else if (line.section === "Generator Module") {
      buckets.Generator += lineTotal;
    } else {
      buckets.Installation += lineTotal;
    }
  }

  return [
    { name: "PV", value: Math.round(buckets.PV) },
    { name: "Battery", value: Math.round(buckets.Battery) },
    { name: "Inverter", value: Math.round(buckets.Inverter) },
    { name: "Generator", value: Math.round(buckets.Generator) },
    { name: "Installation", value: Math.round(buckets.Installation) }
  ].filter((item) => item.value > 0);
}

function buildHybridOptimizationMatrix({
  pvKwp,
  batteryKwh,
  generatorKva,
  baseCapex,
  baseLcoe,
  basePayback,
  baseIrr,
  renewableFraction,
  dieselLitres,
  annualLoadKwh,
  fuelConsumption
}: {
  pvKwp: number;
  batteryKwh: number;
  generatorKva: number;
  baseCapex: number;
  baseLcoe: number;
  basePayback: number;
  baseIrr: number;
  renewableFraction: number;
  dieselLitres: number;
  annualLoadKwh: number;
  fuelConsumption: number;
}) {
  const dieselExposureLitres = Math.max(dieselLitres, annualLoadKwh * fuelConsumption * 0.035);
  return [
    {
      goal: "Lowest CAPEX",
      pvKwp: pvKwp * 0.78,
      batteryKwh: batteryKwh * 0.55,
      generatorKva: generatorKva * 1.08,
      renewableFraction: Math.max(0, renewableFraction - 12),
      dieselLitres: dieselExposureLitres * 1.32,
      capex: baseCapex * 0.74,
      lcoe: baseLcoe * 0.94,
      payback: Math.max(1, basePayback * 0.82),
      irr: baseIrr + 2.1
    },
    {
      goal: "Balanced",
      pvKwp,
      batteryKwh,
      generatorKva,
      renewableFraction,
      dieselLitres: dieselExposureLitres,
      capex: baseCapex,
      lcoe: baseLcoe,
      payback: basePayback,
      irr: baseIrr
    },
    {
      goal: "Renewable",
      pvKwp: pvKwp * 1.42,
      batteryKwh: batteryKwh * 1.65,
      generatorKva: generatorKva * 0.72,
      renewableFraction: Math.min(99.5, renewableFraction + 7),
      dieselLitres: dieselExposureLitres * 0.42,
      capex: baseCapex * 1.34,
      lcoe: baseLcoe * 1.08,
      payback: basePayback * 1.24,
      irr: Math.max(0, baseIrr - 2.4)
    }
  ];
}

function recommendationGoalForOptimization(goal: string) {
  if (goal === "Lowest CAPEX" || goal === "Fastest Payback") return "Lowest CAPEX";
  if (goal === "Lowest Diesel Use" || goal === "Highest Reliability" || goal === "Maximum Renewable Fraction") return "Renewable";
  return "Balanced";
}

function recommendationReasonForOptimization(goal: string) {
  if (goal === "Lowest CAPEX") return "Selects the lowest upfront equipment scope while preserving hybrid backup capability.";
  if (goal === "Fastest Payback") return "Selects the smaller capital case because faster payback is driven mainly by lower initial investment.";
  if (goal === "Lowest Diesel Use") return "Selects the renewable-heavy case because larger PV and battery reduce generator exposure.";
  if (goal === "Highest Reliability") return "Selects the renewable-heavy case because additional PV and storage improve backup resilience.";
  if (goal === "Maximum Renewable Fraction") return "Selects the renewable-heavy case because it maximizes PV and storage contribution.";
  return "Selects the middle case because it balances CAPEX, reliability, renewable share and operating cost.";
}

function buildHybridWarningGroups({
  inputs,
  load,
  sizing,
  dispatch,
  financial,
  bomBackedPayback,
  bomBackedLcoe,
  generatorRuntimeHoursPerDay,
  generatorStartsPerDay
}: {
  inputs: HybridInput;
  load: LoadSummary;
  sizing: SizingResult;
  dispatch: DispatchResult;
  financial: FinancialResult;
  bomBackedPayback: number;
  bomBackedLcoe: number;
  generatorRuntimeHoursPerDay: number;
  generatorStartsPerDay: number;
}) {
  const backupAutonomyHours = (sizing.batteryUsableKwh / Math.max(load.dailyEnergyKwh, 1)) * 24;
  const requiredGeneratorKva = load.peakDemandKw / 0.8;
  const generatorSizingRatio = sizing.generatorKva / Math.max(requiredGeneratorKva, 1);
  const averageGeneratorKw = generatorRuntimeHoursPerDay > 0 ? dispatch.generatorKwh / Math.max(generatorRuntimeHoursPerDay * 365, 1) : 0;
  const generatorNameplateKw = sizing.generatorKva * 0.8;
  const generatorLoading = generatorRuntimeHoursPerDay > 0 ? averageGeneratorKw / Math.max(generatorNameplateKw, 1) : 0.45;
  const renewableTarget = 80;
  const curtailmentPercent = (dispatch.curtailedKwh / Math.max(sizing.pvAnnualGenerationKwh, 1)) * 100;
  const dieselSavingsPercent = Math.max(0, Math.min(100, 100 - (financial.dieselCost / Math.max(load.annualEnergyDemandKwh * inputs.fuelConsumption * inputs.dieselPricePerLitre, 1)) * 100));

  return {
    technical: [
      {
        check: "Import limit respected",
        status: inputs.importLimitKw <= inputs.peakLoadKw ? "pass" : "critical",
        metric: `${formatNumber(inputs.importLimitKw)} kW / ${formatNumber(inputs.peakLoadKw)} kW peak`,
        note: inputs.importLimitKw <= inputs.peakLoadKw ? "Grid import limit is within the submitted peak demand envelope." : "Import limit exceeds the modeled site peak; confirm grid connection assumption."
      },
      {
        check: "Generator sized correctly",
        status: generatorSizingRatio < 0.9 ? "critical" : generatorSizingRatio > 1.8 ? "watch" : "pass",
        metric: `${formatNumber(sizing.generatorKva)} kVA / ${formatNumber(requiredGeneratorKva)} kVA required`,
        note: generatorSizingRatio < 0.9 ? "Generator may not cover critical peak support." : generatorSizingRatio > 1.8 ? "Generator appears oversized; minimum loading should be reviewed." : "Generator capacity is within the expected hybrid backup band."
      },
      {
        check: "Battery autonomy achieved",
        status: backupAutonomyHours < inputs.backupHours * 0.9 ? "critical" : backupAutonomyHours < inputs.backupHours ? "watch" : "pass",
        metric: `${formatOne(backupAutonomyHours)} h / ${inputs.backupHours} h target`,
        note: backupAutonomyHours >= inputs.backupHours ? "Battery usable capacity meets the backup autonomy target." : "Increase usable battery capacity or reduce critical-load assumption."
      },
      {
        check: "Dispatch completed",
        status: dispatch.reliability < inputs.targetReliability ? "watch" : "pass",
        metric: `${formatOne(dispatch.reliability)}% / ${inputs.targetReliability}% target`,
        note: dispatch.reliability >= inputs.targetReliability ? "Dispatch meets the selected reliability target." : "Dispatch reliability is below target; review reserve SOC, grid availability or generator support."
      }
    ] satisfies ValidationRow[],
    design: [
      {
        check: "Generator loading below minimum",
        status: generatorLoading < inputs.generatorMinLoading ? "watch" : "pass",
        metric: `${formatOne(generatorLoading * 100)}% / ${formatOne(inputs.generatorMinLoading * 100)}% minimum`,
        note: generatorLoading < inputs.generatorMinLoading ? "Generator may run lightly loaded; consider a smaller unit or dispatch control." : "Modeled generator loading is within healthy operating range."
      },
      {
        check: "Battery cycles above annual limit",
        status: sizing.batteryCyclesPerYear > 450 ? "critical" : sizing.batteryCyclesPerYear > 350 ? "watch" : "pass",
        metric: `${formatNumber(sizing.batteryCyclesPerYear)} cycles/year`,
        note: sizing.batteryCyclesPerYear > 350 ? "High cycling can shorten battery life; review reserve SOC and dispatch strategy." : "Battery cycling is within the planning band."
      },
      {
        check: "Renewable fraction below target",
        status: sizing.renewableFraction < renewableTarget ? "watch" : "pass",
        metric: `${formatOne(sizing.renewableFraction)}% / ${renewableTarget}% target`,
        note: sizing.renewableFraction >= renewableTarget ? "Renewable fraction meets the hybrid planning target." : "Increase PV/storage or reduce grid and generator dependence."
      },
      {
        check: "Curtailment too high",
        status: curtailmentPercent > 20 ? "watch" : "pass",
        metric: `${formatOne(curtailmentPercent)}% curtailed`,
        note: curtailmentPercent > 20 ? "High curtailment suggests PV, battery, export or flexible-load settings need review." : "Curtailment is within the expected planning range."
      },
      {
        check: "Battery reserve SOC too low",
        status: inputs.reserveSoc < 0.15 ? "watch" : "pass",
        metric: `${formatOne(inputs.reserveSoc * 100)}% reserve`,
        note: inputs.reserveSoc < 0.15 ? "Low reserve SOC may reduce backup resilience during weak-grid events." : "Battery reserve SOC is suitable for hybrid backup operation."
      }
    ] satisfies ValidationRow[],
    financial: [
      {
        check: "Payback exceeds target",
        status: bomBackedPayback > 12 ? "critical" : bomBackedPayback > 8 ? "watch" : "pass",
        metric: `${formatOne(bomBackedPayback)} years / 8 year target`,
        note: bomBackedPayback <= 8 ? "Simple payback is within the preferred planning threshold." : "Review CAPEX, tariff, diesel displacement and battery sizing."
      },
      {
        check: "IRR below hurdle rate",
        status: financial.irr < 8 ? "critical" : financial.irr < 12 ? "watch" : "pass",
        metric: `${formatOne(financial.irr)}% / 12% hurdle`,
        note: financial.irr >= 12 ? "IRR clears the planning hurdle rate." : "IRR is below hurdle; project may need lower CAPEX, higher savings or financing support."
      },
      {
        check: "LCOE above tariff",
        status: bomBackedLcoe > inputs.gridTariffPerKwh * 1.25 ? "critical" : bomBackedLcoe > inputs.gridTariffPerKwh ? "watch" : "pass",
        metric: `${formatNumber(bomBackedLcoe)} vs ${formatNumber(inputs.gridTariffPerKwh)} NGN/kWh`,
        note: bomBackedLcoe <= inputs.gridTariffPerKwh ? "Modeled LCOE is competitive against the current tariff." : "LCOE exceeds tariff; confirm the value of backup, reliability and diesel savings."
      },
      {
        check: "Diesel savings too low",
        status: dieselSavingsPercent < 30 ? "watch" : "pass",
        metric: `${formatOne(dieselSavingsPercent)}% diesel cost reduction`,
        note: dieselSavingsPercent >= 30 ? "Diesel savings are material for the hybrid business case." : "Diesel displacement is weak; review dispatch objective and generator runtime."
      },
      {
        check: "Generator starts excessive",
        status: generatorStartsPerDay > 6 ? "watch" : "pass",
        metric: `${generatorStartsPerDay} starts/day`,
        note: generatorStartsPerDay > 6 ? "Frequent starts may increase maintenance and reduce generator life." : "Generator start frequency is acceptable for planning."
      }
    ] satisfies ValidationRow[]
  };
}

function buildHybridSensitivityRows({
  dieselPrice,
  batteryCost,
  gridTariff,
  loadGrowth,
  baseIrr,
  basePayback,
  baseLcoe
}: {
  dieselPrice: number;
  batteryCost: number;
  gridTariff: number;
  loadGrowth: number;
  baseIrr: number;
  basePayback: number;
  baseLcoe: number;
}) {
  return [
    {
      driver: "Diesel Price",
      baseline: `NGN ${formatNumber(dieselPrice)}/L`,
      case: `+20% to NGN ${formatNumber(dieselPrice * 1.2)}/L`,
      irr: baseIrr + 1.3,
      payback: Math.max(1, basePayback * 0.9),
      lcoe: baseLcoe * 1.03,
      note: "Higher diesel cost improves hybrid savings but raises backup energy cost."
    },
    {
      driver: "Battery Cost",
      baseline: `NGN ${formatNumber(batteryCost)}/kWh`,
      case: `+15% to NGN ${formatNumber(batteryCost * 1.15)}/kWh`,
      irr: Math.max(0, baseIrr - 1.8),
      payback: basePayback * 1.14,
      lcoe: baseLcoe * 1.07,
      note: "Battery price is usually the strongest CAPEX sensitivity."
    },
    {
      driver: "Grid Tariff",
      baseline: `NGN ${formatNumber(gridTariff)}/kWh`,
      case: `+20% to NGN ${formatNumber(gridTariff * 1.2)}/kWh`,
      irr: baseIrr + 1.6,
      payback: Math.max(1, basePayback * 0.88),
      lcoe: baseLcoe * 0.99,
      note: "Higher tariff improves savings from PV and battery dispatch."
    },
    {
      driver: "Load Growth",
      baseline: `${formatOne(loadGrowth)}%/yr`,
      case: `+2 pts to ${formatOne(loadGrowth + 2)}%/yr`,
      irr: baseIrr + 0.8,
      payback: Math.max(1, basePayback * 0.96),
      lcoe: baseLcoe * 0.97,
      note: "More future energy demand improves asset utilization if capacity is adequate."
    }
  ];
}

function buildAlternativeDesigns(pvKwp: number, batteryKwh: number, inverterKw: number, generatorKva: number, paybackYears: number) {
  return [
    {
      option: "CAPEX",
      pv: `${formatNumber(pvKwp * 0.8)} kWp`,
      battery: `${formatNumber(batteryKwh * 0.48)} kWh`,
      inverter: `${formatNumber(inverterKw * 0.9)} kW`,
      generator: `${formatNumber(generatorKva)} kVA`,
      payback: `${formatOne(Math.max(1, paybackYears - 1.2))} yrs`
    },
    {
      option: "Balanced",
      pv: `${formatNumber(pvKwp)} kWp`,
      battery: `${formatNumber(batteryKwh)} kWh`,
      inverter: `${formatNumber(inverterKw)} kW`,
      generator: `${formatNumber(generatorKva)} kVA`,
      payback: `${formatOne(paybackYears)} yrs`
    },
    {
      option: "Renewable",
      pv: `${formatNumber(pvKwp * 1.44)} kWp`,
      battery: `${formatNumber(batteryKwh * 1.67)} kWh`,
      inverter: `${formatNumber(inverterKw * 1.15)} kW`,
      generator: `${formatNumber(generatorKva * 0.75)} kVA`,
      payback: `${formatOne(paybackYears + 1.4)} yrs`
    }
  ];
}
