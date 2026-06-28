"use client";

import { useCallback, useState, type FormEvent } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CashFlowChart } from "@/components/CashFlowChart";
import { ChartCard } from "@/components/ChartCard";
import { ApplianceLoadBuilder, defaultApplianceLoads, type ApplianceLoadBuilderPayload } from "@/components/scenarios/ApplianceLoadBuilder";
import { ScenarioWorkbench, WorkbenchTabPanel } from "@/components/scenarios/ScenarioWorkbench";
import { ProfessionalBomTable } from "@/components/scenarios/ProfessionalBomTable";
import { InfoPanel, InfoRow, InputPanel, NumberInput, SelectInput, ToggleInput } from "@/components/scenarios/WorkbenchPrimitives";
import { createBomBackedFinancials } from "@/lib/engines/bomFinancials";
import { createGridTieBom } from "@/lib/engines/bomEngine";
import { calculateLoadSummary } from "@/lib/engines/loadEngine";
import { defaultGridTieInput, runGridTieScenarioEngine, type GridTieInput, type GridTieSizingMode } from "@/lib/engines/scenarios/gridTie";
import type { SizingResult } from "@/lib/types";

const formatNumber = (value: number) => Math.round(value).toLocaleString("en-NG");
const money = (value: number) => `NGN ${formatNumber(value)}`;

const defaultInputs = defaultGridTieInput;
const workbenchTabs = [
  { id: "inputs", label: "Inputs" },
  { id: "sizing", label: "Sizing" },
  { id: "dispatch", label: "Energy" },
  { id: "financials", label: "Financials" },
  { id: "bom", label: "BOM" },
  { id: "warnings", label: "Warnings" },
  { id: "report", label: "Report" }
];

type ConsumptionMode = "basic" | "advanced" | "expert";
type LoadSource = "annual" | "builder";
type OptimizationObjective =
  | "fastest-payback"
  | "highest-roi"
  | "maximum-self-consumption"
  | "maximum-energy-offset"
  | "lowest-capex"
  | "maximum-roof-utilization";
type ExtendedTextField = "loadProfileFile" | "smartMeterFile" | "csvFile" | "location" | "state" | "roofType" | "optimizationObjective";
type ExtendedNumberField = "latitude" | "longitude" | "shadingPercent" | "modulePowerW" | "performanceRatio" | "degradationPercent" | "maxExportPowerKw";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const optimizationObjectives: Array<{ value: OptimizationObjective; label: string; sizingMode: GridTieSizingMode }> = [
  { value: "fastest-payback", label: "Fastest Payback", sizingMode: "recommended" },
  { value: "highest-roi", label: "Highest ROI", sizingMode: "recommended" },
  { value: "maximum-self-consumption", label: "Maximum Self Consumption", sizingMode: "recommended" },
  { value: "maximum-energy-offset", label: "Maximum Energy Offset", sizingMode: "maximum" },
  { value: "lowest-capex", label: "Lowest CAPEX", sizingMode: "conservative" },
  { value: "maximum-roof-utilization", label: "Maximum Roof Utilization", sizingMode: "maximum" }
];

const defaultExtendedInputs = {
  monthlyConsumption: [19800, 19200, 20500, 21100, 21800, 20600, 19700, 20100, 20300, 21000, 19600, 20300],
  loadProfileFile: "",
  smartMeterFile: "",
  csvFile: "",
  location: "Kura Cluster",
  state: "Kano",
  latitude: 12.0022,
  longitude: 8.592,
  shadingPercent: 5,
  roofType: "metal-sheet",
  modulePowerW: 620,
  performanceRatio: 0.78,
  degradationPercent: 0.5,
  maxExportPowerKw: 0,
  optimizationObjective: "maximum-self-consumption" as OptimizationObjective
};
const defaultBuilderSummary = calculateLoadSummary(defaultApplianceLoads());

export default function GridTieScenarioPage() {
  const [draft, setDraft] = useState(defaultInputs);
  const [inputs, setInputs] = useState(defaultInputs);
  const [activeTab, setActiveTab] = useState("inputs");
  const [consumptionMode, setConsumptionMode] = useState<ConsumptionMode>("basic");
  const [loadSource, setSelectedLoadSource] = useState<LoadSource>("annual");
  const [builderSummary, setBuilderSummary] = useState(defaultBuilderSummary);
  const [extendedInputs, setExtendedInputs] = useState(defaultExtendedInputs);
  const builderAnnualConsumptionKwh = Math.round(builderSummary.dailyEnergyKwh * 365);
  const displayedAnnualConsumptionKwh = loadSource === "builder" ? builderAnnualConsumptionKwh : draft.annualConsumptionKwh;
  const result = runGridTieScenarioEngine(inputs);
  const { project, load, sizing, financial, warnings, selfConsumption, selfSufficiency, exportEnergyKwh, curtailedKwh, annualSavings, exportRevenue, roofRequiredM2, roofUtilization, monthlyGeneration, loadVsPv, sizingOptions, co2SavingsTonnes } = result;
  const annualSelfConsumedKwh = Math.max(0, sizing.pvAnnualGenerationKwh - exportEnergyKwh - curtailedKwh);
  const curtailmentPercent = (curtailedKwh / Math.max(sizing.pvAnnualGenerationKwh, 1)) * 100;
  const connectionConstrained = sizing.inverterKw >= inputs.connectionLimitKw * 0.98;
  const roofConstrained = roofUtilization >= 95;
  const bom = createGridTieBom(project, sizing);
  const bomFinancial = createBomBackedFinancials(financial, project, load, bom.totals.total, {
    annualRevenue: annualSavings,
    annualOpex: bom.totals.total * project.financial.annualOmPercent,
    batteryReplacementCost: 0
  });
  const monthlyPerformance = monthlyGeneration.map((item) => {
    const monthlyLoad = load.annualEnergyDemandKwh / 12;
    const monthlySelfConsumed = Math.min(monthlyLoad, item.generation * (selfConsumption / 100));
    return {
      month: item.month,
      load: monthlyLoad,
      pv: item.generation,
      gridImport: Math.max(0, monthlyLoad - monthlySelfConsumed)
    };
  });

  function updateNumber(name: keyof GridTieInput, value: string) {
    setDraft((current) => ({ ...current, [name]: Number(value) }));
  }

  function updateBoolean(name: keyof GridTieInput, checked: boolean) {
    setDraft((current) => ({ ...current, [name]: checked }));
  }

  function updateSelect<T extends keyof GridTieInput>(name: T, value: GridTieInput[T]) {
    setDraft((current) => ({ ...current, [name]: value }));
  }

  function updateExtendedNumber(name: ExtendedNumberField, value: string) {
    setExtendedInputs((current) => ({ ...current, [name]: Number(value) }));
  }

  function updateExtendedText(name: ExtendedTextField, value: string) {
    setExtendedInputs((current) => ({ ...current, [name]: value }));
  }

  function updateMonthlyConsumption(index: number, value: string) {
    setExtendedInputs((current) => ({
      ...current,
      monthlyConsumption: current.monthlyConsumption.map((item, itemIndex) => itemIndex === index ? Number(value) : item)
    }));
  }

  function applyMonthlyConsumption() {
    const annualConsumption = extendedInputs.monthlyConsumption.reduce((sum, value) => sum + value, 0);
    setSelectedLoadSource("annual");
    setDraft((current) => ({ ...current, annualConsumptionKwh: annualConsumption }));
  }

  function applyApplianceLoad(payload: ApplianceLoadBuilderPayload) {
    setSelectedLoadSource("builder");
    setBuilderSummary(payload.summary);
  }

  const updateBuilderLoad = useCallback((payload: ApplianceLoadBuilderPayload) => {
    setBuilderSummary(payload.summary);
  }, []);

  function selectLoadSource(source: LoadSource) {
    setSelectedLoadSource(source);
  }

  function updateFileName(name: "loadProfileFile" | "smartMeterFile" | "csvFile", fileName: string) {
    setExtendedInputs((current) => ({ ...current, [name]: fileName }));
  }

  function calculate() {
    const calculationInputs = loadSource === "builder"
      ? { ...draft, annualConsumptionKwh: builderAnnualConsumptionKwh }
      : draft;
    setInputs(calculationInputs);
    setActiveTab("sizing");
  }

  function selectSizingMode(mode: GridTieSizingMode) {
    setDraft((current) => ({ ...current, sizingMode: mode }));
    setInputs((current) => ({ ...current, sizingMode: mode }));
    setActiveTab("sizing");
  }

  function submitInputs(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  function resetCalculator() {
    setDraft(defaultInputs);
    setInputs(defaultInputs);
    setConsumptionMode("basic");
    setSelectedLoadSource("annual");
    setBuilderSummary(defaultBuilderSummary);
    setExtendedInputs(defaultExtendedInputs);
  }

  return (
    <div className="grid gap-4">
      <GridTieWorkflowStrip activeStep={activeTab} />

    <ScenarioWorkbench
      scenario="grid-tie"
      badge="Grid-tie"
      mode="PV / Export control"
      title="Behind-the-meter PV model"
      description="Self-consumption, export, curtailment, interconnection and ROI."
      statusTitle="Submitted grid-tie case"
      status={[
        { label: "Annual consumption", value: `${formatNumber(inputs.annualConsumptionKwh)} kWh` },
        { label: "Tariff", value: `${money(inputs.tariffPerKwh)}/kWh` },
        { label: "Export mode", value: inputs.zeroExport ? "Zero export" : `${money(inputs.exportTariffPerKwh)}/kWh export` },
        { label: "Connection limit", value: `${inputs.connectionLimitKw} kW` }
      ]}
      tabs={workbenchTabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      actions={
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={resetCalculator} className="rounded-md border border-line bg-white px-4 py-2 text-[13px] font-medium text-ink shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            Reset
          </button>
          <button type="button" onClick={calculate} className="rounded-md border border-juneko-green bg-juneko-green px-4 py-2 text-[13px] font-medium text-white shadow-sm">
            Calculate
          </button>
        </div>
      }
    >
      <WorkbenchTabPanel active={activeTab === "inputs"}>
      <form id="setup" onSubmit={submitInputs} className="grid gap-4 rounded-md border border-line bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <ModuleEyebrow>Inputs</ModuleEyebrow>
            <h2 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Bill, roof, module and interconnection assumptions</h2>
            <p className="mt-2 max-w-3xl text-[13px] leading-[1.6] text-muted dark:text-slate-400">Define the common inputs used by the grid-tie sizing engine.</p>
          </div>
        </div>
        <section className="grid gap-5">
          <InputPanel title="A. Customer Consumption">
            <div className="grid gap-3 rounded-md border border-line bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
              <div className="grid gap-3 md:grid-cols-[minmax(240px,420px)_1fr] md:items-end">
                <SelectInput label="Sizing Load Source" value={loadSource} onChange={(value) => selectLoadSource(value as LoadSource)}>
                  <option value="annual">Annual Consumption</option>
                  <option value="builder">Appliance Load Builder</option>
                </SelectInput>
                <div className="rounded-md border border-line bg-[#f8faf8] px-3 py-2 text-[12px] leading-[1.6] text-muted">
                  {loadSource === "builder"
                    ? `Using appliance totals: ${formatNumber(builderAnnualConsumptionKwh)} kWh/year. Annual consumption is read-only.`
                    : "Using manual annual, monthly or uploaded consumption inputs."}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {(["basic", "advanced", "expert"] satisfies ConsumptionMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setConsumptionMode(mode)}
                  className={`rounded-md border px-3 py-2 text-[13px] font-medium capitalize ${
                    consumptionMode === mode ? "border-[#0d6b45] bg-[#0d6b45] text-white" : "border-line bg-white text-ink"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
            {consumptionMode === "basic" ? (
              <div className="grid gap-3 xl:grid-cols-4">
                <NumberInput label="Annual consumption" unit="kWh/year" value={displayedAnnualConsumptionKwh} disabled={loadSource === "builder"} onChange={(value) => updateNumber("annualConsumptionKwh", value)} />
                <NumberInput label="Monthly bill" unit="NGN/month" value={draft.monthlyBill} onChange={(value) => updateNumber("monthlyBill", value)} />
                <NumberInput label="Tariff" unit="NGN/kWh" value={draft.tariffPerKwh} onChange={(value) => updateNumber("tariffPerKwh", value)} />
                <NumberInput label="Demand charge" unit="NGN/kW" value={draft.demandChargePerKw} onChange={(value) => updateNumber("demandChargePerKw", value)} />
              </div>
            ) : null}
            {consumptionMode === "advanced" ? (
              <div className="grid gap-3">
                <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
                  {months.map((month, index) => (
                    <NumberInput key={month} label={month} unit="kWh" value={extendedInputs.monthlyConsumption[index]} disabled={loadSource === "builder"} onChange={(value) => updateMonthlyConsumption(index, value)} />
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-white p-3">
                  <span className="text-[13px] text-muted">Annual total: {formatNumber(extendedInputs.monthlyConsumption.reduce((sum, value) => sum + value, 0))} kWh</span>
                  <button type="button" disabled={loadSource === "builder"} onClick={applyMonthlyConsumption} className="rounded-md border border-[#0d6b45] bg-[#0d6b45] px-4 py-2 text-[13px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-40">Apply Monthly Total</button>
                </div>
              </div>
            ) : null}
            {consumptionMode === "expert" ? (
              <div className="grid gap-3 xl:grid-cols-3">
                <FileInput label="Upload 8760 load profile" fileName={extendedInputs.loadProfileFile} onChange={(fileName) => updateFileName("loadProfileFile", fileName)} />
                <FileInput label="Upload smart meter data" fileName={extendedInputs.smartMeterFile} onChange={(fileName) => updateFileName("smartMeterFile", fileName)} />
                <FileInput label="Upload CSV" fileName={extendedInputs.csvFile} onChange={(fileName) => updateFileName("csvFile", fileName)} />
              </div>
            ) : null}
          </InputPanel>

          <ApplianceLoadBuilder
            title="Advanced appliance load builder"
            active={loadSource === "builder"}
            onActiveChange={(active) => selectLoadSource(active ? "builder" : "annual")}
            onChange={updateBuilderLoad}
            activeNote="Active. Appliance load totals are selected as the grid-tie sizing source."
            inactiveNote="Inactive. Annual consumption is selected as the sizing load source."
          />

          <InputPanel title="B. Site & Roof">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <TextInput label="Location" value={extendedInputs.location} onChange={(value) => updateExtendedText("location", value)} />
              <SelectInput label="State" value={extendedInputs.state} onChange={(value) => updateExtendedText("state", value)}>
                {["Abuja", "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"].map((state) => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </SelectInput>
              <NumberInput label="Latitude" step="0.0001" value={extendedInputs.latitude} onChange={(value) => updateExtendedNumber("latitude", value)} />
              <NumberInput label="Longitude" step="0.0001" value={extendedInputs.longitude} onChange={(value) => updateExtendedNumber("longitude", value)} />
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <NumberInput label="Roof area" unit="m2" value={draft.roofAreaM2} onChange={(value) => updateNumber("roofAreaM2", value)} />
            <NumberInput label="Roof tilt" unit="deg" value={draft.roofTiltDeg} onChange={(value) => updateNumber("roofTiltDeg", value)} />
            <SelectInput label="Roof orientation" value={draft.roofOrientation} onChange={(value) => updateSelect("roofOrientation", value as GridTieInput["roofOrientation"])}>
              <option value="south">South / optimal</option>
              <option value="east-west">East-west</option>
              <option value="flat">Flat roof</option>
              <option value="north">North / constrained</option>
            </SelectInput>
              <NumberInput label="Shading" unit="%" value={extendedInputs.shadingPercent} onChange={(value) => updateExtendedNumber("shadingPercent", value)} />
              <SelectInput label="Roof type" value={extendedInputs.roofType} onChange={(value) => updateExtendedText("roofType", value)}>
                <option value="metal-sheet">Metal sheet</option>
                <option value="concrete">Concrete</option>
                <option value="standing-seam">Standing seam</option>
                <option value="ground-mount">Ground mount</option>
              </SelectInput>
            </div>
          </InputPanel>

          <InputPanel title="C. PV Design">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
            <SelectInput label="Module type" value={draft.moduleType} onChange={(value) => updateSelect("moduleType", value as GridTieInput["moduleType"])}>
              <option value="mono-perc">Mono PERC</option>
              <option value="topcon">TOPCon</option>
              <option value="hjt">HJT</option>
            </SelectInput>
              <NumberInput label="Module power" unit="W" value={extendedInputs.modulePowerW} onChange={(value) => updateExtendedNumber("modulePowerW", value)} />
            <NumberInput label="Module efficiency" step="0.001" value={draft.moduleEfficiency} onChange={(value) => updateNumber("moduleEfficiency", value)} />
              <NumberInput label="Performance ratio" step="0.01" value={extendedInputs.performanceRatio} onChange={(value) => updateExtendedNumber("performanceRatio", value)} />
            <NumberInput label="DC/AC ratio" step="0.05" value={draft.dcAcRatio} onChange={(value) => updateNumber("dcAcRatio", value)} />
              <NumberInput label="Degradation" unit="%/year" step="0.1" value={extendedInputs.degradationPercent} onChange={(value) => updateExtendedNumber("degradationPercent", value)} />
            </div>
          </InputPanel>

          <InputPanel title="D. Grid Connection">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <NumberInput label="Connection limit" unit="kWac" value={draft.connectionLimitKw} onChange={(value) => updateNumber("connectionLimitKw", value)} />
              <ToggleInput label="Export allowed" checked={!draft.zeroExport} onChange={(checked) => updateBoolean("zeroExport", !checked)} />
              <NumberInput label="Export tariff" unit="NGN/kWh" value={draft.exportTariffPerKwh} onChange={(value) => updateNumber("exportTariffPerKwh", value)} />
              <ToggleInput label="Zero export" checked={draft.zeroExport} onChange={(checked) => updateBoolean("zeroExport", checked)} />
              <NumberInput label="Maximum export power" unit="kW" value={extendedInputs.maxExportPowerKw} onChange={(value) => updateExtendedNumber("maxExportPowerKw", value)} />
            </div>
          </InputPanel>

          <InputPanel title="E. Optimization Objective">
            <SelectInput
              label="Optimization Objective"
              value={extendedInputs.optimizationObjective}
              onChange={(value) => {
                const objective = optimizationObjectives.find((item) => item.value === value) ?? optimizationObjectives[2];
                updateExtendedText("optimizationObjective", objective.value);
                updateSelect("sizingMode", objective.sizingMode);
              }}
            >
              {optimizationObjectives.map((objective) => (
                <option key={objective.value} value={objective.value}>{objective.label}</option>
              ))}
            </SelectInput>
            <div className="rounded-md border border-line bg-white p-3 text-[13px] leading-[1.6] text-muted">
              Selected objective drives the PV sizing option. Current sizing option: {draft.sizingMode}.
            </div>
          </InputPanel>
        </section>
      </form>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "sizing"}>
      <section id="sizing" className="grid gap-4">
        <ModuleHeader label="Sizing" title="Recommended system" description="Primary grid-tie sizing result after applying demand, roof, module, inverter and interconnection assumptions." />
        <RecommendedSystem
          sizing={sizing}
          roofUtilization={roofUtilization}
          roofRequiredM2={roofRequiredM2}
          modulePowerW={extendedInputs.modulePowerW}
          inputs={inputs}
        />
        <PvSizingRecommendationEngine
          sizing={sizing}
          sizingOptions={sizingOptions}
          inputs={inputs}
          financialPayback={financial.paybackYears}
          selectedMode={inputs.sizingMode}
          onSelect={selectSizingMode}
        />
        <RoofUtilizationPanel roofAreaM2={inputs.roofAreaM2} roofRequiredM2={roofRequiredM2} roofUtilization={roofUtilization} />
        <PvSystemDetails
          sizing={sizing}
          modulePowerW={extendedInputs.modulePowerW}
          moduleEfficiency={inputs.moduleEfficiency}
          roofRequiredM2={roofRequiredM2}
          annualYieldKwh={sizing.pvAnnualGenerationKwh}
        />
      </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "dispatch"}>
      <section id="consumption" className="grid gap-4">
        <ModuleHeader label="Energy" title="Energy analysis" description="Explains why the selected grid-tie PV system is sized this way." />
        <AnnualEnergySummary
          loadKwh={load.annualEnergyDemandKwh}
          pvGenerationKwh={sizing.pvAnnualGenerationKwh}
          energyOffset={selfSufficiency}
          selfConsumption={selfConsumption}
          exportEnergyKwh={exportEnergyKwh}
          curtailmentKwh={curtailedKwh}
          co2SavingsTonnes={co2SavingsTonnes}
        />
        <section className="grid gap-5 xl:grid-cols-2">
          <ChartCard title="Daily Load vs PV"><LoadVsPvChart data={loadVsPv} /></ChartCard>
          <ChartCard title="Monthly Performance"><MonthlyPerformanceChart data={monthlyPerformance} /></ChartCard>
        </section>
        <section className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
          <ChartCard title="Self Consumption">
            <SelfConsumptionChart
              selfConsumption={selfConsumption}
              exportShare={exportEnergyKwh / Math.max(sizing.pvAnnualGenerationKwh, 1) * 100}
              curtailmentShare={curtailedKwh / Math.max(sizing.pvAnnualGenerationKwh, 1) * 100}
            />
          </ChartCard>
          <InfoPanel title="Energy Flow">
            <InfoRow label="Consumed onsite" value={`${formatNumber(annualSelfConsumedKwh)} kWh`} />
            <InfoRow label="Exported" value={`${formatNumber(exportEnergyKwh)} kWh`} />
            <InfoRow label="Curtailed" value={`${formatNumber(curtailedKwh)} kWh`} />
            <InfoRow label="Grid import after PV" value={`${formatNumber(Math.max(0, load.annualEnergyDemandKwh - annualSelfConsumedKwh))} kWh`} />
            <InfoRow label="Zero export" value={inputs.zeroExport ? "Enabled" : "Disabled"} />
          </InfoPanel>
        </section>
      </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "financials"}>
      <section className="grid gap-4">
        <ModuleHeader label="Financials" title="Grid-tie financial essentials" description="Bill reduction, payback and simple project economics for the selected grid-tie system." />
        <EconomicSnapshot financial={bomFinancial} annualSavings={annualSavings} onOpenBom={() => setActiveTab("bom")} />
        <ElectricityBillSnapshot monthlyBill={inputs.monthlyBill} annualSavings={annualSavings} />
        <section className="grid gap-3 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div>
            <ModuleEyebrow>Cash Flow</ModuleEyebrow>
            <h3 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">{inputs.sizingMode === "maximum" ? "20-year cash flow" : `${project.financial.projectLifetimeYears}-year cash flow`}</h3>
          </div>
          <ChartCard title="Cumulative Cash Flow"><CashFlowChart data={bomFinancial.cashFlows} /></ChartCard>
        </section>
        <RoiSummary financial={bomFinancial} annualSavings={annualSavings} lifetimeYears={project.financial.projectLifetimeYears} onOpenBom={() => setActiveTab("bom")} />
      </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "bom"}>
        <ProfessionalBomTable bom={bom} title="Grid-tie bill of materials" />
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "warnings"}>
        <section className="grid gap-4">
          <ModuleHeader label="Warnings" title="Design validation" description="Engineering checks for roof area, grid connection, export behavior, curtailment and payback readiness." />
          <DesignValidationPanel
            checks={[
              {
                label: "Roof area sufficient",
                status: roofUtilization <= 100 ? "pass" : "critical",
                note: `${formatNumber(roofUtilization)}% of available roof area used.`
              },
              {
                label: "Connection limit respected",
                status: sizing.inverterKw <= inputs.connectionLimitKw ? "pass" : "critical",
                note: `${formatNumber(sizing.inverterKw)} kW inverter against ${formatNumber(inputs.connectionLimitKw)} kW connection limit.`
              },
              {
                label: "DC/AC ratio acceptable",
                status: inputs.dcAcRatio >= 1.05 && inputs.dcAcRatio <= 1.35 ? "pass" : "watch",
                note: `${inputs.dcAcRatio.toFixed(2)} selected ratio. Typical planning band is 1.05 to 1.35.`
              },
              {
                label: inputs.zeroExport ? "Export disabled" : "Export enabled",
                status: inputs.zeroExport ? "watch" : "pass",
                note: inputs.zeroExport ? "PV surplus must be curtailed or controlled at the point of interconnection." : `${formatNumber(exportEnergyKwh)} kWh/year exported.`
              },
              {
                label: "Curtailment below 10%",
                status: curtailmentPercent <= 10 ? "pass" : "watch",
                note: `${curtailmentPercent.toFixed(1)}% of annual PV generation is curtailed.`
              },
              {
                label: "Payback below 5 years",
                status: financial.paybackYears <= 5 ? "pass" : "watch",
                note: `${financial.paybackYears} year simple payback.`
              }
            ]}
          />
          <TechnicalChecksPanel
            checks={[
              {
                label: "PV oversized?",
                status: curtailmentPercent > 10 || selfConsumption < 70 ? "watch" : "pass",
                note: `${formatNumber(selfConsumption)}% self-consumption and ${curtailmentPercent.toFixed(1)}% curtailment.`
              },
              {
                label: "Inverter oversized?",
                status: sizing.inverterKw > inputs.connectionLimitKw ? "critical" : "pass",
                note: `${formatNumber(sizing.inverterKw)} kW inverter capacity.`
              },
              {
                label: "Roof constrained?",
                status: roofConstrained ? "watch" : "pass",
                note: `${formatNumber(roofRequiredM2)} m2 required from ${formatNumber(inputs.roofAreaM2)} m2 available.`
              },
              {
                label: "Connection constrained?",
                status: connectionConstrained ? "watch" : "pass",
                note: `${formatNumber(inputs.connectionLimitKw)} kW grid connection limit.`
              },
              {
                label: "Export restricted?",
                status: inputs.zeroExport ? "watch" : "pass",
                note: inputs.zeroExport ? "Export restriction is active." : "Export is allowed within current assumptions."
              }
            ]}
            warnings={warnings.map((warning) => warning.message)}
          />
        </section>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "report"}>
      <section id="report" className="grid gap-4">
        <ModuleHeader label="Report" title="Scenario summary" description="Compact grid-tie recommendation for quick review and export." />
        <GridTieReportSummary
          sizing={sizing}
          modulePowerW={extendedInputs.modulePowerW}
          roofUtilization={roofUtilization}
          selfSufficiency={selfSufficiency}
          annualSavings={annualSavings}
          financial={bomFinancial}
        />
      </section>
      </WorkbenchTabPanel>
    </ScenarioWorkbench>
    </div>
  );
}

function GridTieWorkflowStrip({ activeStep }: { activeStep: string }) {
  const steps = [
    { id: "inputs", label: "Inputs", detail: "Bills, roof, tariff" },
    { id: "sizing", label: "Sizing Engine", detail: "PV and inverter" },
    { id: "dispatch", label: "Energy Analysis", detail: "Yield and export" },
    { id: "financials", label: "Financial Analysis", detail: "Savings and payback" },
    { id: "warnings", label: "Validation", detail: "Engineering checks" },
    { id: "report", label: "Report", detail: "Recommendation" }
  ];

  return (
    <section className="rounded-md border border-line/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <ModuleEyebrow>Grid-Tie Scenario Workflow</ModuleEyebrow>
          <h1 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Grid-tie engineering workflow</h1>
        </div>
        <div className="grid gap-2 md:grid-cols-3 xl:grid-cols-6">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={`rounded-md border px-3 py-2 ${
                activeStep === step.id
                  ? "border-[#0d6b45] bg-[#eef8f1] text-[#0d6b45] dark:border-emerald-400 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "border-line bg-[#f8faf8] text-muted dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
              }`}
            >
              <div className="text-[10px] font-medium uppercase tracking-[0.08em]">{String(index + 1).padStart(2, "0")}</div>
              <div className="mt-1 text-[12px] font-medium leading-[1.2]">{step.label}</div>
              <div className="mt-1 text-[11px] leading-[1.4]">{step.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ModuleHeader({ label, title, description }: { label: string; title: string; description: string }) {
  return (
    <div className="rounded-md border border-line/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <ModuleEyebrow>{label}</ModuleEyebrow>
      <h2 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">{title}</h2>
      <p className="mt-2 max-w-4xl text-[13px] leading-[1.6] text-muted dark:text-slate-400">{description}</p>
    </div>
  );
}

function ModuleEyebrow({ children }: { children: React.ReactNode }) {
  return <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">{children}</div>;
}

function RecommendedSystem({
  sizing,
  roofUtilization,
  roofRequiredM2,
  modulePowerW,
  inputs
}: {
  sizing: SizingResult;
  roofUtilization: number;
  roofRequiredM2: number;
  modulePowerW: number;
  inputs: GridTieInput;
}) {
  const moduleCount = estimateModuleCount(sizing.pvKwp, modulePowerW);

  return (
    <section className="grid gap-4 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SizingHeroCard label="Recommended PV" value={`${formatNumber(sizing.pvKwp)} kWp`} detail={`${formatNumber(moduleCount)} modules at ${formatNumber(modulePowerW)} W`} />
        <SizingHeroCard label="Recommended Inverter" value={`${formatNumber(sizing.inverterKw)} kW`} detail={`${formatNumber(inputs.connectionLimitKw)} kW grid connection limit`} />
        <SizingHeroCard label="DC/AC Ratio" value={inputs.dcAcRatio.toFixed(2)} detail="Selected inverter loading ratio" />
        <SizingHeroCard label="Roof Utilization" value={`${formatNumber(roofUtilization)}%`} detail={`${formatNumber(roofRequiredM2)} m2 used`} />
      </div>
    </section>
  );
}

function SizingHeroCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-md border border-line bg-[#f8faf8] p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">{label}</div>
      <div data-kpi="true" className="mt-3 font-mono text-[26px] font-medium leading-[1.2] tabular-nums text-ink dark:text-white">{value}</div>
      <div className="mt-2 text-[12px] leading-[1.6] text-muted dark:text-slate-400">{detail}</div>
    </div>
  );
}

function PvSizingRecommendationEngine({
  sizing,
  sizingOptions,
  inputs,
  financialPayback,
  selectedMode,
  onSelect
}: {
  sizing: SizingResult;
  sizingOptions: { conservative: number; recommended: number; maximum: number };
  inputs: GridTieInput;
  financialPayback: number;
  selectedMode: GridTieSizingMode;
  onSelect: (mode: GridTieSizingMode) => void;
}) {
  const yieldPerKwp = sizing.pvAnnualGenerationKwh / Math.max(sizing.pvKwp, 1);
  const options = [
    {
      mode: "conservative" as GridTieSizingMode,
      title: "Conservative Design",
      basis: "Best payback",
      summary: "Smaller PV array, lower CAPEX and lower export/curtailment exposure.",
      pv: sizingOptions.conservative
    },
    {
      mode: "recommended" as GridTieSizingMode,
      title: "Recommended Design",
      basis: "Best balance",
      summary: "Balanced PV size for bill offset, roof use, interconnection and payback.",
      pv: sizingOptions.recommended
    },
    {
      mode: "maximum" as GridTieSizingMode,
      title: "Aggressive Design",
      basis: "Maximum roof utilization",
      summary: "Largest practical PV array under roof and interconnection constraints.",
      pv: sizingOptions.maximum
    }
  ];

  return (
    <section className="grid gap-4 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div>
        <ModuleEyebrow>PV Sizing Recommendation Engine</ModuleEyebrow>
        <h3 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Automatically generated sizing options</h3>
        <p className="mt-2 max-w-4xl text-[13px] leading-[1.6] text-muted dark:text-slate-400">
          Select a design to rerun the grid-tie scenario. Energy, financials, warnings and report outputs update from the selected option.
        </p>
      </div>
      <div className="grid gap-3 xl:grid-cols-3">
        {options.map((option) => {
          const inverterKw = estimateInverterKw(option.pv, inputs);
          const payback = estimateOptionPayback(option.pv, sizingOptions.recommended, financialPayback);
          const annualGeneration = option.pv * yieldPerKwp;
          const energyOffset = Math.min(100, (annualGeneration / Math.max(inputs.annualConsumptionKwh, 1)) * 100);
          const roofRequiredM2 = roofAreaForOption(option.pv, inputs.moduleEfficiency);
          const roofUse = Math.min(100, (roofRequiredM2 / Math.max(inputs.roofAreaM2, 1)) * 100);
          const curtailmentRisk = inputs.zeroExport && energyOffset > 65 ? "Watch export control and curtailment." : "Inside normal grid-tie planning band.";
          const selected = selectedMode === option.mode;

          return (
            <button
              key={option.mode}
              type="button"
              onClick={() => onSelect(option.mode)}
              className={`grid gap-4 rounded-md border p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                selected
                  ? "border-[#0d6b45] bg-[#eef8f1] dark:border-emerald-400 dark:bg-emerald-950/40"
                  : "border-line bg-[#f8faf8] dark:border-slate-800 dark:bg-slate-900"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">{option.basis}</div>
                  <h4 className="mt-1 text-[15px] font-medium text-ink dark:text-white">{option.title}</h4>
                </div>
                {selected ? <span className="rounded-md border border-[#0d6b45] bg-white px-2 py-1 text-[10px] font-medium uppercase tracking-[0.06em] text-[#0d6b45]">Selected</span> : null}
              </div>
              <p className="text-[12px] leading-[1.6] text-muted dark:text-slate-400">{option.summary}</p>
              <div className="grid gap-2">
                <RecommendationMetric label="PV Size" value={`${formatNumber(option.pv)} kWp`} />
                <RecommendationMetric label="Inverter" value={`${formatNumber(inverterKw)} kW`} />
                <RecommendationMetric label="Roof Use" value={`${formatNumber(roofUse)}%`} />
                <RecommendationMetric label="Annual Generation" value={`${formatNumber(annualGeneration)} kWh`} />
                <RecommendationMetric label="Energy Offset" value={`${formatNumber(energyOffset)}%`} />
                <RecommendationMetric label="Payback" value={`${payback.toFixed(1)} years`} />
              </div>
              <div className={`rounded-md border px-3 py-2 text-[12px] leading-[1.5] ${
                curtailmentRisk.startsWith("Watch") ? "border-amber-200 bg-amber-50 text-amber-700" : "border-emerald-200 bg-emerald-50 text-[#0d6b45]"
              }`}>
                {curtailmentRisk}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function RecommendationMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line pt-2 text-[12px] dark:border-slate-800">
      <span className="text-muted dark:text-slate-400">{label}</span>
      <span className="font-mono font-medium tabular-nums text-ink dark:text-white">{value}</span>
    </div>
  );
}

function RoofUtilizationPanel({ roofAreaM2, roofRequiredM2, roofUtilization }: { roofAreaM2: number; roofRequiredM2: number; roofUtilization: number }) {
  const remaining = Math.max(0, roofAreaM2 - roofRequiredM2);
  const safeUtilization = Math.min(100, Math.max(0, roofUtilization));

  return (
    <section className="grid gap-4 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div>
        <ModuleEyebrow>Roof Utilization</ModuleEyebrow>
        <h3 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Available roof capacity</h3>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <InfoTile label="Roof Available" value={`${formatNumber(roofAreaM2)} m2`} />
        <InfoTile label="Roof Used" value={`${formatNumber(roofRequiredM2)} m2`} />
        <InfoTile label="Roof Remaining" value={`${formatNumber(remaining)} m2`} />
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">
          <span>Utilization</span>
          <span>{formatNumber(safeUtilization)}%</span>
        </div>
        <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800">
          <div className="h-full rounded-full bg-[#0d6b45]" style={{ width: `${safeUtilization}%` }} />
        </div>
      </div>
    </section>
  );
}

function PvSystemDetails({
  sizing,
  modulePowerW,
  moduleEfficiency,
  roofRequiredM2,
  annualYieldKwh
}: {
  sizing: SizingResult;
  modulePowerW: number;
  moduleEfficiency: number;
  roofRequiredM2: number;
  annualYieldKwh: number;
}) {
  const moduleCount = estimateModuleCount(sizing.pvKwp, modulePowerW);
  const stringCount = Math.max(1, Math.ceil(moduleCount / 18));
  const modulesPerString = Math.max(1, Math.ceil(moduleCount / stringCount));
  const inverterCount = Math.max(1, Math.ceil(sizing.inverterKw / 100));

  return (
    <section className="grid gap-4 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div>
        <ModuleEyebrow>PV System Details</ModuleEyebrow>
        <h3 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Module, string and inverter quantities</h3>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <InfoTile label="Number of Modules" value={formatNumber(moduleCount)} />
        <InfoTile label="String Count" value={formatNumber(stringCount)} />
        <InfoTile label="Modules per String" value={formatNumber(modulesPerString)} />
        <InfoTile label="Inverter Count" value={formatNumber(inverterCount)} />
        <InfoTile label="Estimated Yield" value={`${formatNumber(annualYieldKwh)} kWh/year`} />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <InfoTile label="Module Power" value={`${formatNumber(modulePowerW)} W`} />
        <InfoTile label="Module Efficiency" value={`${(moduleEfficiency * 100).toFixed(1)}%`} detail={`${formatNumber(roofRequiredM2)} m2 array area`} />
      </div>
    </section>
  );
}

function InfoTile({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-md border border-line bg-[#f8faf8] p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">{label}</div>
      <div className="mt-2 font-mono text-[13px] font-medium tabular-nums text-ink dark:text-white">{value}</div>
      {detail ? <div className="mt-1 text-[11px] leading-[1.6] text-muted dark:text-slate-400">{detail}</div> : null}
    </div>
  );
}

function AnnualEnergySummary({
  loadKwh,
  pvGenerationKwh,
  energyOffset,
  selfConsumption,
  exportEnergyKwh,
  curtailmentKwh,
  co2SavingsTonnes
}: {
  loadKwh: number;
  pvGenerationKwh: number;
  energyOffset: number;
  selfConsumption: number;
  exportEnergyKwh: number;
  curtailmentKwh: number;
  co2SavingsTonnes: number;
}) {
  return (
    <section className="grid gap-4 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div>
        <ModuleEyebrow>Annual Energy Summary</ModuleEyebrow>
        <h3 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Grid-tie energy balance</h3>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <InfoTile label="Load" value={`${formatNumber(loadKwh)} kWh`} />
        <InfoTile label="PV Generation" value={`${formatNumber(pvGenerationKwh)} kWh`} />
        <InfoTile label="Energy Offset" value={`${formatNumber(energyOffset)}%`} />
        <InfoTile label="Self Consumption" value={`${formatNumber(selfConsumption)}%`} />
        <InfoTile label="Export" value={`${formatNumber(exportEnergyKwh)} kWh`} />
        <InfoTile label="Curtailment" value={`${formatNumber(curtailmentKwh)} kWh`} />
        <InfoTile label="CO2 Savings" value={`${formatNumber(co2SavingsTonnes)} t/yr`} />
      </div>
    </section>
  );
}

function GridTieReportSummary({
  sizing,
  modulePowerW,
  roofUtilization,
  selfSufficiency,
  annualSavings,
  financial
}: {
  sizing: SizingResult;
  modulePowerW: number;
  roofUtilization: number;
  selfSufficiency: number;
  annualSavings: number;
  financial: ReturnType<typeof runGridTieScenarioEngine>["financial"];
}) {
  const moduleCount = estimateModuleCount(sizing.pvKwp, modulePowerW);
  const stringCount = Math.max(1, Math.ceil(moduleCount / 18));
  const inverterCount = Math.max(1, Math.ceil(sizing.inverterKw / 100));

  return (
    <div className="grid gap-4">
      <ReportSummarySection title="Executive Summary">
        <InfoTile label="Recommended PV" value={`${formatNumber(sizing.pvKwp)} kWp`} />
        <InfoTile label="Recommended Inverter" value={`${formatNumber(sizing.inverterKw)} kW`} />
        <InfoTile label="Roof Utilization" value={`${formatNumber(roofUtilization)}%`} />
        <InfoTile label="Energy Offset" value={`${formatNumber(selfSufficiency)}%`} />
        <InfoTile label="Annual Savings" value={money(annualSavings)} />
        <InfoTile label="Payback" value={`${financial.paybackYears} years`} />
      </ReportSummarySection>

      <ReportSummarySection title="Technical Summary">
        <InfoTile label="Modules" value={formatNumber(moduleCount)} />
        <InfoTile label="Strings" value={formatNumber(stringCount)} />
        <InfoTile label="Inverters" value={formatNumber(inverterCount)} />
        <InfoTile label="Yield" value={`${formatNumber(sizing.pvAnnualGenerationKwh)} kWh/year`} />
      </ReportSummarySection>

      <ReportSummarySection title="Financial Summary">
        <InfoTile label="BOM CAPEX" value={money(financial.capex.total)} />
        <InfoTile label="IRR" value={`${financial.irr}%`} />
        <InfoTile label="LCOE" value={`${money(financial.lcoe)}/kWh`} />
        <InfoTile label="Payback" value={`${financial.paybackYears} years`} />
      </ReportSummarySection>

      <section className="grid gap-4 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div>
          <ModuleEyebrow>Export</ModuleEyebrow>
          <h3 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Scenario outputs</h3>
        </div>
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
          <button type="button" onClick={() => window.print()} className="rounded-md border border-[#0d6b45] bg-[#0d6b45] px-4 py-2 text-left text-[13px] font-medium text-white">Export PDF</button>
          <a href="/reports?format=excel" className="rounded-md border border-line bg-white px-4 py-2 text-[13px] font-medium text-ink dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">Export Excel</a>
          <a href="/reports?type=technical" className="rounded-md border border-line bg-white px-4 py-2 text-[13px] font-medium text-ink dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">Technical Report</a>
          <a href="/reports?type=executive" className="rounded-md border border-line bg-white px-4 py-2 text-[13px] font-medium text-ink dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">Executive Summary</a>
        </div>
      </section>
    </div>
  );
}

function ReportSummarySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div>
        <ModuleEyebrow>{title}</ModuleEyebrow>
        <h3 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">{title}</h3>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{children}</div>
    </section>
  );
}

type ValidationStatus = "pass" | "watch" | "critical";
type ValidationCheck = {
  label: string;
  status: ValidationStatus;
  note: string;
};

function DesignValidationPanel({ checks }: { checks: ValidationCheck[] }) {
  return (
    <section className="grid gap-4 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div>
        <ModuleEyebrow>Design Validation</ModuleEyebrow>
        <h3 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Grid-tie readiness checks</h3>
      </div>
      <div className="grid gap-2">
        {checks.map((check) => <ValidationRow key={check.label} check={check} />)}
      </div>
    </section>
  );
}

function TechnicalChecksPanel({ checks, warnings }: { checks: ValidationCheck[]; warnings: string[] }) {
  return (
    <section className="grid gap-4 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div>
        <ModuleEyebrow>Technical Checks</ModuleEyebrow>
        <h3 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Sizing constraints and engine warnings</h3>
      </div>
      <div className="grid gap-2">
        {checks.map((check) => <ValidationRow key={check.label} check={check} />)}
      </div>
      <div className="rounded-md border border-line bg-[#f8faf8] p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">Engine Warnings</div>
        <div className="mt-3 grid gap-2">
          {warnings.length ? warnings.map((warning) => (
            <div key={warning} className="text-[13px] leading-[1.6] text-ink dark:text-slate-100">{warning}</div>
          )) : (
            <div className="text-[13px] leading-[1.6] text-muted dark:text-slate-400">No additional grid-tie engine warnings.</div>
          )}
        </div>
      </div>
    </section>
  );
}

function ValidationRow({ check }: { check: ValidationCheck }) {
  const statusClasses = {
    pass: "border-emerald-200 bg-emerald-50 text-[#0d6b45] dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
    watch: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200",
    critical: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
  };
  const statusIcon = check.status === "pass" ? "OK" : check.status === "watch" ? "WATCH" : "CRITICAL";

  return (
    <div className="grid gap-3 rounded-md border border-line bg-[#f8faf8] p-3 md:grid-cols-[minmax(180px,0.55fr)_auto_minmax(240px,1fr)] md:items-center dark:border-slate-800 dark:bg-slate-900">
      <div className="text-[13px] font-medium text-ink dark:text-white">{check.label}</div>
      <div className={`w-fit rounded-md border px-2 py-1 text-[10px] font-medium uppercase tracking-[0.06em] ${statusClasses[check.status]}`}>{statusIcon}</div>
      <div className="text-[12px] leading-[1.6] text-muted dark:text-slate-400">{check.note}</div>
    </div>
  );
}

function estimateModuleCount(pvKwp: number, modulePowerW: number) {
  return Math.max(1, Math.ceil((pvKwp * 1000) / Math.max(modulePowerW, 1)));
}

function roofAreaForOption(pvKwp: number, moduleEfficiency: number) {
  return (pvKwp * 1000) / Math.max(moduleEfficiency * 1000, 1);
}

function estimateInverterKw(pvKwp: number, inputs: GridTieInput) {
  return Math.round(Math.min(pvKwp / Math.max(inputs.dcAcRatio, 0.1), inputs.connectionLimitKw));
}

function estimateOptionPayback(optionPv: number, recommendedPv: number, financialPayback: number) {
  const scale = optionPv / Math.max(recommendedPv, 1);
  return Math.max(1, financialPayback * (0.82 + scale * 0.18));
}

function EconomicSnapshot({
  financial,
  annualSavings,
  onOpenBom
}: {
  financial: ReturnType<typeof runGridTieScenarioEngine>["financial"];
  annualSavings: number;
  onOpenBom: () => void;
}) {
  return (
    <section className="grid gap-4 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <ModuleEyebrow>Economic Snapshot</ModuleEyebrow>
          <h3 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Essential economics</h3>
          <p className="mt-2 text-[12px] leading-[1.6] text-muted dark:text-slate-400">CAPEX is sourced from the active grid-tie BOM.</p>
        </div>
        <button type="button" onClick={onOpenBom} className="rounded-md border border-line bg-white px-3 py-2 text-[12px] font-medium text-[#0d6b45] shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-300">Open BOM</button>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <InfoTile label="BOM CAPEX" value={money(financial.capex.total)} />
        <InfoTile label="Annual Savings" value={money(annualSavings)} />
        <InfoTile label="LCOE" value={`${money(financial.lcoe)}/kWh`} />
        <InfoTile label="Payback" value={`${financial.paybackYears} years`} />
        <InfoTile label="IRR" value={`${financial.irr}%`} />
      </div>
    </section>
  );
}

function ElectricityBillSnapshot({ monthlyBill, annualSavings }: { monthlyBill: number; annualSavings: number }) {
  const beforePv = monthlyBill * 12;
  const afterPv = Math.max(0, beforePv - annualSavings);

  return (
    <section className="grid gap-4 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div>
        <ModuleEyebrow>Electricity Bill</ModuleEyebrow>
        <h3 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Before and after PV</h3>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <InfoTile label="Before PV" value={money(beforePv)} detail="Annual grid electricity bill" />
        <InfoTile label="After PV" value={money(afterPv)} detail="Estimated annual bill after PV savings" />
        <InfoTile label="Annual Savings" value={money(annualSavings)} detail="Self-consumption and export value" />
      </div>
    </section>
  );
}

function RoiSummary({
  financial,
  annualSavings,
  lifetimeYears,
  onOpenBom
}: {
  financial: ReturnType<typeof runGridTieScenarioEngine>["financial"];
  annualSavings: number;
  lifetimeYears: number;
  onOpenBom: () => void;
}) {
  const totalSavings = annualSavings * lifetimeYears;
  const netSavings = totalSavings - financial.capex.total;

  return (
    <section className="grid gap-4 rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <ModuleEyebrow>ROI Summary</ModuleEyebrow>
          <h3 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Simple return view</h3>
          <p className="mt-2 text-[12px] leading-[1.6] text-muted dark:text-slate-400">Net savings subtract the active BOM total from lifetime bill savings.</p>
        </div>
        <button type="button" onClick={onOpenBom} className="rounded-md border border-line bg-white px-3 py-2 text-[12px] font-medium text-[#0d6b45] shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-300">Open BOM</button>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <InfoTile label="BOM CAPEX" value={money(financial.capex.total)} />
        <InfoTile label="Total Savings" value={money(totalSavings)} detail={`${lifetimeYears} years`} />
        <InfoTile label="Net Savings" value={money(netSavings)} />
        <InfoTile label="IRR" value={`${financial.irr}%`} />
        <InfoTile label="NPV" value={money(financial.npv)} />
      </div>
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
        className="h-9 border border-line bg-white px-2 text-sm outline-none focus:border-juneko-green"
      />
    </label>
  );
}

function FileInput({ label, fileName, onChange }: { label: string; fileName: string; onChange: (fileName: string) => void }) {
  return (
    <label className="grid cursor-pointer gap-1.5 rounded-md border border-line bg-white p-3">
      <span className="text-xs font-black uppercase text-muted">{label}</span>
      <span className="text-sm font-medium text-ink">{fileName || "Choose file"}</span>
      <input
        type="file"
        className="sr-only"
        accept=".csv,.xlsx,.xls,.json,.txt"
        onChange={(event) => onChange(event.target.files?.[0]?.name ?? "")}
      />
    </label>
  );
}

function MonthlyPerformanceChart({ data }: { data: Array<{ month: string; load: number; pv: number; gridImport: number }> }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip formatter={(value) => `${formatNumber(Number(value))} kWh`} />
        <Bar dataKey="load" fill="#8fa0b5" name="Load" />
        <Bar dataKey="pv" fill="#0d6b45" name="PV Generation" />
        <Bar dataKey="gridImport" fill="#1769aa" name="Grid Import" />
      </BarChart>
    </ResponsiveContainer>
  );
}

function LoadVsPvChart({ data }: { data: Array<{ hour: string; load: number; pv: number }> }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#dfe6df" />
        <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} unit=" kW" />
        <Tooltip />
        <Area type="monotone" dataKey="pv" stroke="#0d6b45" fill="#0d6b45" fillOpacity={0.25} name="PV" />
        <Area type="monotone" dataKey="load" stroke="#1769aa" fill="#1769aa" fillOpacity={0.12} name="Load" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function SelfConsumptionChart({ selfConsumption, exportShare, curtailmentShare }: { selfConsumption: number; exportShare: number; curtailmentShare: number }) {
  const data = [
    { name: "Self-consumed", value: Math.max(0, selfConsumption) },
    { name: "Export", value: Math.max(0, exportShare) },
    { name: "Curtailment", value: Math.max(0, curtailmentShare) }
  ];
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" outerRadius={92} label>
          <Cell fill="#0d6b45" />
          <Cell fill="#1769aa" />
          <Cell fill="#c64a36" />
        </Pie>
        <Tooltip formatter={(value) => `${Number(value).toFixed(1)}%`} />
      </PieChart>
    </ResponsiveContainer>
  );
}
