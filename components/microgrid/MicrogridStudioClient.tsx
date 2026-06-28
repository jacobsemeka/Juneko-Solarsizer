"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, type Path, type UseFormRegister } from "react-hook-form";
import { ChartCard } from "@/components/ChartCard";
import { EnergyMixChart } from "@/components/EnergyMixChart";
import { LoadProfileChart } from "@/components/LoadProfileChart";
import { MetricCard } from "@/components/MetricCard";
import { WarningBadge } from "@/components/WarningBadge";
import { BatterySocChart } from "@/components/charts/BatterySocChart";
import { DieselBatteryTradeoffChart } from "@/components/charts/DieselBatteryTradeoffChart";
import { DispatchStackChart } from "@/components/charts/DispatchStackChart";
import { GeneratorRuntimeChart } from "@/components/charts/GeneratorRuntimeChart";
import { OptimizationTradeoffChart } from "@/components/charts/OptimizationTradeoffChart";
import { RevenueForecastChart } from "@/components/charts/RevenueForecastChart";
import { TariffSensitivityChart } from "@/components/charts/TariffSensitivityChart";
import { TransformerLoadingChart } from "@/components/charts/TransformerLoadingChart";
import { VillageGrowthChart } from "@/components/charts/VillageGrowthChart";
import { ProfessionalBomTable } from "@/components/scenarios/ProfessionalBomTable";
import { OptimizationResultsTable } from "@/components/tables/OptimizationResultsTable";
import { createBomBackedFinancials } from "@/lib/engines/bomFinancials";
import { createMicrogridBom, type BomLineItem } from "@/lib/engines/bomEngine";
import { runMicrogridScenario } from "@/lib/engines/microgridEngine";
import { optimizeSystem } from "@/lib/engines/optimizationEngine";
import { formToProject, microgridFormSchema, projectToForm, type MicrogridFormInput, type MicrogridFormValues } from "@/lib/microgrid/microgridFormSchema";
import { sampleProject } from "@/lib/sampleProject";
import { getSolarProfile, states } from "@/lib/solar/nigeriaSolarDatabase";
import { useMicrogridStore } from "@/lib/stores/microgridStore";
import type { DispatchResult, SizingResult } from "@/lib/types";

const formatNumber = (value: number) => Math.round(value).toLocaleString("en-NG");
const money = (value: number) => `NGN ${formatNumber(value)}`;

const inputSteps = [
  { id: "project", label: "1. Site Setup", eyebrow: "1. Site Setup", summary: "Where the project is, what type of microgrid it is, and the reliability target" },
  { id: "load", label: "2. Community Loads", eyebrow: "2. Community Loads", summary: "Households, productive loads, anchor demand and growth" },
  { id: "network", label: "3. Distribution Network", eyebrow: "3. Distribution Network", summary: "LV length, transformers, conductor, poles, losses and diversity" },
  { id: "engineering", label: "4. Energy System", eyebrow: "4. Energy System", summary: "PV, BESS, autonomy, inverter reserve and generator support" },
  { id: "financial", label: "5. Tariff & Revenue", eyebrow: "5. Tariff & Revenue", summary: "Tariffs, collection efficiency, grants, diesel and lifecycle cost inputs" },
  { id: "grid", label: "6. Optimization", eyebrow: "6. Optimization", summary: "Interconnection limits, export rules, anchor demand and optimization intent" }
] as const;

const resultTabs = [
  { id: "sizing", label: "Sizing" },
  { id: "dispatch", label: "Dispatch" },
  { id: "optimization", label: "Optimization" },
  { id: "bom", label: "BOM" },
  { id: "financials", label: "Financials" },
  { id: "warnings", label: "Warnings" },
  { id: "report", label: "Report" }
] as const;

type InputStepId = (typeof inputSteps)[number]["id"];
type ResultTabId = (typeof resultTabs)[number]["id"];
type ValidationRow = { group: string; check: string; status: string; note: string };
type BomBackedFinancials = ReturnType<typeof createBomBackedFinancials>;

const useCases = ["Villages", "Industrial clusters", "Campuses", "Estates", "Agricultural communities", "Mini-industrial parks"];

export function MicrogridStudioClient() {
  const [activeInputStep, setActiveInputStep] = useState<InputStepId>("project");
  const [activeResultTab, setActiveResultTab] = useState<ResultTabId>("sizing");
  const project = useMicrogridStore((state) => state.project);
  const lastCalculatedAt = useMicrogridStore((state) => state.lastCalculatedAt);
  const setProject = useMicrogridStore((state) => state.setProject);
  const resetProject = useMicrogridStore((state) => state.reset);
  const form = useForm<MicrogridFormInput, unknown, MicrogridFormValues>({
    resolver: zodResolver(microgridFormSchema),
    defaultValues: projectToForm(project),
    mode: "onBlur"
  });

  const selectedState = String(form.watch("state") ?? project.setup.state);
  const selectedSolar = getSolarProfile(selectedState);
  const result = useMemo(() => runMicrogridScenario(project), [project]);
  const optimization = useMemo(() => optimizeSystem(project), [project]);
  const { load, sizing, dispatch, financial, network, growth, warnings } = result;
  const bom = useMemo(() => createMicrogridBom(project, sizing), [project, sizing]);
  const bomFinancial = useMemo(
    () => createBomBackedFinancials(financial, project, load, bom.totals.total),
    [financial, project, load, bom]
  );
  const best = optimization[0];
  const submittedSolar = getSolarProfile(project.setup.state);
  const calculatedTime = new Intl.DateTimeFormat("en-NG", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "short", timeZone: "UTC" }).format(new Date(lastCalculatedAt));
  const revenueForecast = bomFinancial.cashFlows
    .filter((item) => item.year > 0 && item.year <= 10)
    .map((item) => ({
      year: item.year,
      revenue: bomFinancial.annualRevenue * (1 + project.financial.demandGrowthPercent) ** (item.year - 1),
      opex: bomFinancial.annualOpex * (1 + project.financial.demandGrowthPercent) ** (item.year - 1)
    }));
  const networkLengthKm = roundValue((project.microgrid?.lvNetworkLengthKm ?? network.lvNetworkLengthKm) + (project.microgrid?.mvNetworkLengthKm ?? 0));
  const generationBomLines = bom.lines.filter((line) =>
    [
      "PV Generator & Mechanical",
      "DC Electrical & Roof DC Safety",
      "AC Electrical, Power Conversion & Grid Interface",
      "Monitoring & Controls",
      "Engineering, Planning & Project Services",
      "Commissioning, Testing & Compliance",
      "Operations & Maintenance",
      "BESS Module",
      "Generator Module"
    ].includes(line.section)
  );
  const distributionBomLines = bom.lines.filter((line) => line.section === "Distribution Network");
  const reliabilityTarget = project.setup.targetReliability;
  const microgridValidationRows = [
    {
      group: "Reliability",
      check: "Reliability target",
      status: dispatch.reliability >= reliabilityTarget ? "Pass" : "Watch",
      note: `${dispatch.reliability}% modeled reliability against ${reliabilityTarget}% target.`
    },
    {
      group: "Reliability",
      check: "Unmet load",
      status: dispatch.unmetLoadKwh <= load.annualEnergyDemandKwh * 0.01 ? "Pass" : "Critical",
      note: `${formatNumber(dispatch.unmetLoadKwh)} kWh/year unmet load.`
    },
    {
      group: "Network",
      check: "Transformer loading",
      status: network.transformerLoadingPercent <= 85 ? "Pass" : network.transformerLoadingPercent <= 100 ? "Watch" : "Critical",
      note: `${network.transformerLoadingPercent}% loading on ${network.transformerCount} transformer(s).`
    },
    {
      group: "Network",
      check: "Network losses",
      status: network.distributionLossKwhYear <= load.annualEnergyDemandKwh * 0.08 ? "Pass" : "Watch",
      note: `${formatNumber(network.distributionLossKwhYear)} kWh/year distribution losses.`
    },
    {
      group: "Commercial",
      check: "Tariff adequacy",
      status: bomFinancial.requiredTariff <= (project.microgrid?.maxTariffPerKwh ?? Number.POSITIVE_INFINITY) ? "Pass" : "Watch",
      note: `${money(bomFinancial.requiredTariff)}/kWh required tariff against ${money(project.financial.targetTariffPerKwh)}/kWh tested tariff.`
    },
    {
      group: "Commercial",
      check: "Collection efficiency",
      status: (project.financial.collectionEfficiency ?? 0.9) >= 0.9 ? "Pass" : "Watch",
      note: `${roundValue((project.financial.collectionEfficiency ?? 0.9) * 100)}% effective collection efficiency.`
    }
  ];
  const errorFor = (name: keyof MicrogridFormInput) => form.formState.errors[name]?.message?.toString();
  const activeInputIndex = inputSteps.findIndex((step) => step.id === activeInputStep);
  const previousInputStep = inputSteps[activeInputIndex - 1];
  const nextInputStep = inputSteps[activeInputIndex + 1];

  useEffect(() => {
    function syncTabFromHash() {
      const hash = window.location.hash.replace("#", "");
      if (hash === "community-load") {
        setActiveInputStep("load");
      }
      if (resultTabs.some((tab) => tab.id === hash)) {
        setActiveResultTab(hash as ResultTabId);
      }
    }

    syncTabFromHash();
    window.addEventListener("hashchange", syncTabFromHash);
    return () => window.removeEventListener("hashchange", syncTabFromHash);
  }, []);

  function onSubmit(values: MicrogridFormValues) {
    setProject(formToProject(values));
    form.reset(values);
  }

  function handleReset() {
    resetProject();
    form.reset(projectToForm(sampleProject));
  }

  function showResultTab(tabId: ResultTabId) {
    setActiveResultTab(tabId);
    window.setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  }

  return (
    <div className="grid gap-5">
      <section className="overflow-hidden border border-line bg-white shadow-sm">
        <div className="grid gap-4 border-b border-line bg-white p-4 xl:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em]">
              <span className="text-juneko-green">Microgrid Scenario</span>
              <span className="text-muted">/</span>
              <span className="text-muted">PV + BESS + Generator + Distribution</span>
            </div>
            <h2 className="mt-2 text-[13px] font-medium uppercase tracking-[0.06em] text-ink">Community mini-grid development model</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
              Structure the project like a real mini-grid development case: community demand, distribution network, energy system, tariff and revenue model,
              then calculate the recommended PV, battery, inverter, generator, dispatch, BOM, tariff adequacy and warnings.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {useCases.map((useCase) => (
                <span key={useCase} className="border border-line bg-slate-50 px-2 py-1 text-xs text-muted">{useCase}</span>
              ))}
            </div>
          </div>
          <div className="grid gap-3 border border-line bg-slate-50 p-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Current calculated project</div>
            <div className="grid grid-cols-2 gap-3">
              <MiniStat label="Project" value={project.setup.name} />
              <MiniStat label="Location" value={`${project.setup.community}, ${project.setup.state}`} />
              <MiniStat label="Solar resource" value={`${sizing.peakSunHours} PSH/day`} />
              <MiniStat label="Calculated" value={calculatedTime} />
            </div>
          </div>
        </div>
        <form id="setup" onSubmit={form.handleSubmit(onSubmit)} className="grid gap-5 p-5">
          <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
            <div className="grid gap-5">
              <WorkflowTabs items={inputSteps} activeId={activeInputStep} onChange={setActiveInputStep} />
              <div className="border border-line bg-slate-50 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{inputSteps[activeInputIndex].eyebrow}</div>
                <div className="mt-1 text-sm font-semibold text-muted">{inputSteps[activeInputIndex].summary}</div>
              </div>
              {activeInputStep === "project" ? (
              <InputSection eyebrow="1. Site Setup" title="Site setup" description="Define the project location, microgrid type, grid context, target reliability and solar resource before moving into demand and network modeling.">
                <div className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
                  <div className="grid gap-4">
                    <div className="border border-line bg-slate-50 p-4">
                      <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">Site Information</h4>
                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <TextField register={form.register} name="name" label="Project name" error={errorFor("name")} />
                        <SelectField register={form.register} name="country" label="Country" error={errorFor("country")}>
                          <option value="Nigeria">Nigeria</option>
                        </SelectField>
                        <SelectField register={form.register} name="state" label="State / FCT" error={errorFor("state")}>
                          {states.map((state) => <option key={state} value={state}>{state}</option>)}
                        </SelectField>
                        <TextField register={form.register} name="community" label="Community" error={errorFor("community")} />
                        <NumberField register={form.register} name="latitude" label="Latitude" step="0.0001" error={errorFor("latitude")} />
                        <NumberField register={form.register} name="longitude" label="Longitude" step="0.0001" error={errorFor("longitude")} />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="border border-line bg-slate-50 p-4">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">Microgrid Type</h4>
                        <div className="mt-4">
                          <SelectField register={form.register} name="microgridType" label="Project topology" error={errorFor("microgridType")}>
                            <option value="village">Village</option>
                            <option value="industrial-cluster">Industrial cluster</option>
                            <option value="campus">Campus</option>
                            <option value="estate">Estate</option>
                            <option value="mini-industrial-park">Mini-industrial park</option>
                            <option value="agricultural-community">Agricultural community</option>
                          </SelectField>
                        </div>
                      </div>

                      <div className="border border-line bg-slate-50 p-4">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">Grid Context</h4>
                        <div className="mt-4">
                          <SelectField register={form.register} name="gridAvailability" label="Operating context" error={errorFor("gridAvailability")}>
                            <option value="off-grid">Off-grid</option>
                            <option value="weak-grid">Weak grid</option>
                            <option value="grid-connected">Grid-connected</option>
                            <option value="future-grid-arrival">Future grid arrival</option>
                          </SelectField>
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="border border-line bg-slate-50 p-4">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">Reliability Target</h4>
                        <div className="mt-4">
                          <SelectField register={form.register} name="targetReliability" label="Target uptime" unit="%" error={errorFor("targetReliability")}>
                            <option value={95}>95%</option>
                            <option value={97}>97%</option>
                            <option value={98}>98%</option>
                            <option value={99}>99%</option>
                            <option value={99.5}>99.5%</option>
                          </SelectField>
                        </div>
                      </div>

                      <div className="border border-line bg-slate-50 p-4">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">Commercial Basis</h4>
                        <div className="mt-4">
                          <NumberField register={form.register} name="exchangeRate" label="Exchange rate" unit="NGN/USD" error={errorFor("exchangeRate")} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border border-line bg-white p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">Solar Resource</h4>
                    <p className="mt-2 text-sm leading-6 text-muted">Automatically populated from the selected Nigerian state.</p>
                    <div className="mt-5 grid gap-3">
                      <InfoRow label="State / FCT" value={selectedState} />
                      <InfoRow label="Solar zone" value={selectedSolar.region} />
                      <InfoRow label="Peak sun hours" value={`${selectedSolar.peakSunHours} h/day`} />
                      <InfoRow label="Temperature" value={`${selectedSolar.averageTemperatureC} deg C`} />
                      <InfoRow label="Resource basis" value="State-level Nigerian solar database" />
                    </div>
                    <div className="mt-5">
                      <NumberField register={form.register} name="peakSunHoursOverride" label="Manual PSH override" unit="h/day" step="0.1" placeholder={`${selectedSolar.peakSunHours}`} error={errorFor("peakSunHoursOverride")} />
                    </div>
                  </div>
                </div>
              </InputSection>
              ) : null}
              {activeInputStep === "load" ? (
              <div id="community-load">
              <InputSection eyebrow="2. Community Loads" title="Community load model" description="Build the mini-grid demand base by customer tier, commercial activity, institutions, productive use, anchor loads and growth assumptions.">
                <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
                  <div className="grid gap-4">
                    <LoadGroup title="Residential Loads" description="Tiered household demand for village and estate load growth.">
                      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                        <NumberField register={form.register} name="tier1Customers" label="Tier 1 customers" error={errorFor("tier1Customers")} />
                        <NumberField register={form.register} name="tier2Customers" label="Tier 2 customers" error={errorFor("tier2Customers")} />
                        <NumberField register={form.register} name="tier3Customers" label="Tier 3 customers" error={errorFor("tier3Customers")} />
                        <NumberField register={form.register} name="tier4Customers" label="Tier 4 customers" error={errorFor("tier4Customers")} />
                        <NumberField register={form.register} name="tier5Customers" label="Tier 5 customers" error={errorFor("tier5Customers")} />
                        <NumberField register={form.register} name="tier1KwhDay" label="Tier 1 demand" unit="kWh/day each" step="0.1" error={errorFor("tier1KwhDay")} />
                        <NumberField register={form.register} name="tier2KwhDay" label="Tier 2 demand" unit="kWh/day each" step="0.1" error={errorFor("tier2KwhDay")} />
                        <NumberField register={form.register} name="tier3KwhDay" label="Tier 3 demand" unit="kWh/day each" step="0.1" error={errorFor("tier3KwhDay")} />
                        <NumberField register={form.register} name="tier4KwhDay" label="Tier 4 demand" unit="kWh/day each" step="0.1" error={errorFor("tier4KwhDay")} />
                        <NumberField register={form.register} name="tier5KwhDay" label="Tier 5 demand" unit="kWh/day each" step="0.1" error={errorFor("tier5KwhDay")} />
                      </div>
                    </LoadGroup>

                    <div className="grid gap-4 xl:grid-cols-2">
                      <LoadGroup title="Commercial Loads" description="MSMEs and service businesses that drive daytime revenue.">
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                          <NumberField register={form.register} name="shops" label="Shops" error={errorFor("shops")} />
                          <NumberField register={form.register} name="restaurants" label="Restaurants" error={errorFor("restaurants")} />
                          <NumberField register={form.register} name="barbers" label="Barbers" error={errorFor("barbers")} />
                          <NumberField register={form.register} name="coldRooms" label="Cold rooms" error={errorFor("coldRooms")} />
                          <NumberField register={form.register} name="ictCenters" label="ICT centers" error={errorFor("ictCenters")} />
                          <NumberField register={form.register} name="waterVendors" label="Water vendors" error={errorFor("waterVendors")} />
                        </div>
                      </LoadGroup>

                      <LoadGroup title="Institutional Loads" description="Community public-service loads and critical facilities.">
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                          <NumberField register={form.register} name="schools" label="School" error={errorFor("schools")} />
                          <NumberField register={form.register} name="clinics" label="Clinic" error={errorFor("clinics")} />
                          <NumberField register={form.register} name="mosques" label="Mosque" error={errorFor("mosques")} />
                          <NumberField register={form.register} name="churches" label="Church" error={errorFor("churches")} />
                          <NumberField register={form.register} name="townHalls" label="Town hall" error={errorFor("townHalls")} />
                        </div>
                      </LoadGroup>
                    </div>

                    <div className="grid gap-4 xl:grid-cols-2">
                      <LoadGroup title="Productive Loads" description="Income-generating uses that shape viability and tariff affordability.">
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                          <NumberField register={form.register} name="millingMachines" label="Rice mill" error={errorFor("millingMachines")} />
                          <NumberField register={form.register} name="weldingLoads" label="Welding" error={errorFor("weldingLoads")} />
                          <NumberField register={form.register} name="waterPumps" label="Water pump" error={errorFor("waterPumps")} />
                          <NumberField register={form.register} name="cassavaProcessing" label="Cassava processing" error={errorFor("cassavaProcessing")} />
                          <NumberField register={form.register} name="agriculturalProcessing" label="Agricultural processing" error={errorFor("agriculturalProcessing")} />
                        </div>
                      </LoadGroup>

                      <LoadGroup title="Anchor Loads" description="Large stable offtakers that affect revenue, uptime and dispatch.">
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                          <NumberField register={form.register} name="telecomSystems" label="Telecom tower" error={errorFor("telecomSystems")} />
                          <NumberField register={form.register} name="hospitalAnchorLoads" label="Hospital" error={errorFor("hospitalAnchorLoads")} />
                          <NumberField register={form.register} name="factoryAnchorLoads" label="Factory" error={errorFor("factoryAnchorLoads")} />
                          <NumberField register={form.register} name="coldRoomClusters" label="Cold room cluster" error={errorFor("coldRoomClusters")} />
                          <NumberField register={form.register} name="streetLights" label="Street lights" error={errorFor("streetLights")} />
                        </div>
                      </LoadGroup>
                    </div>

                    <LoadGroup title="Demand Growth" description="Growth rates are applied to lifecycle demand and financial projections after Calculate.">
                      <div className="grid gap-3 md:grid-cols-3">
                        <NumberField register={form.register} name="residentialGrowthPercent" label="Residential growth" unit="%/yr" step="0.01" error={errorFor("residentialGrowthPercent")} />
                        <NumberField register={form.register} name="commercialGrowthPercent" label="Commercial growth" unit="%/yr" step="0.01" error={errorFor("commercialGrowthPercent")} />
                        <NumberField register={form.register} name="anchorGrowthPercent" label="Anchor growth" unit="%/yr" step="0.01" error={errorFor("anchorGrowthPercent")} />
                      </div>
                    </LoadGroup>
                  </div>

                  <aside className="border border-line bg-slate-50 p-4">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Submitted Load Outputs</div>
                    <h4 className="mt-1 text-sm font-semibold text-ink">Current calculated demand</h4>
                    <div className="mt-4 grid gap-3">
                      <InfoRow label="Daily energy" value={`${formatNumber(load.dailyEnergyKwh)} kWh/day`} />
                      <InfoRow label="Peak demand" value={`${load.peakDemandKw} kW`} />
                      <InfoRow label="Day load" value={`${formatNumber(load.daytimeLoadKwh)} kWh/day`} />
                      <InfoRow label="Night load" value={`${formatNumber(load.nighttimeLoadKwh)} kWh/day`} />
                      <InfoRow label="Critical load" value={`${formatNumber(load.criticalLoadKwh)} kWh/day`} />
                    </div>
                    <div className="mt-4 border border-line bg-white p-3 text-sm leading-6 text-muted">Edits stay in draft until you click Calculate. The submitted community-load model then feeds sizing, dispatch, BOM, financials, warnings and report.</div>
                  </aside>
                </div>
              </InputSection>
              </div>
              ) : null}
              {activeInputStep === "network" ? (
              <InputSection eyebrow="3. Distribution Network" title="Distribution network" description="Model the physical network that makes a microgrid different from a single energy system: route length, conductors, transformers, poles and losses.">
                <div className="grid gap-4 xl:grid-cols-2">
                  <LoadGroup title="Network Design" description="Route assumptions used for pole count, distribution cost and network loss checks.">
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                      <NumberField register={form.register} name="networkLengthKm" label="Network length" unit="km" step="0.1" error={errorFor("networkLengthKm")} />
                      <NumberField register={form.register} name="lvNetworkLengthKm" label="LV network" unit="km" step="0.1" error={errorFor("lvNetworkLengthKm")} />
                      <NumberField register={form.register} name="mvNetworkLengthKm" label="MV network" unit="km" step="0.1" error={errorFor("mvNetworkLengthKm")} />
                      <NumberField register={form.register} name="transformerCount" label="Transformer count" error={errorFor("transformerCount")} />
                      <NumberField register={form.register} name="poleCount" label="Pole count" error={errorFor("poleCount")} />
                      <NumberField register={form.register} name="poleSpacingM" label="Pole spacing" unit="m" error={errorFor("poleSpacingM")} />
                    </div>
                  </LoadGroup>

                  <LoadGroup title="Conductors" description="Select the conductor family used as the network planning basis.">
                    <div className="grid gap-3 md:grid-cols-2">
                      <SelectField register={form.register} name="conductorType" label="Conductor family" error={errorFor("conductorType")}>
                        <option value="AAC">AAC</option>
                        <option value="AAAC">AAAC</option>
                        <option value="ACSR">ACSR</option>
                        <option value="ABC">ABC</option>
                      </SelectField>
                      <NumberField register={form.register} name="diversityFactor" label="Diversity factor" step="0.01" error={errorFor("diversityFactor")} />
                    </div>
                  </LoadGroup>

                  <LoadGroup title="Transformers" description="Transformer rating and count drive loading checks and distribution BOM quantities.">
                    <div className="grid gap-3 md:grid-cols-2">
                      <NumberField register={form.register} name="transformerSizeKva" label="Transformer rating" unit="kVA" error={errorFor("transformerSizeKva")} />
                      <NumberField register={form.register} name="transformerCount" label="Transformer count" error={errorFor("transformerCount")} />
                    </div>
                  </LoadGroup>

                  <LoadGroup title="Losses" description="Target network loss is applied to the submitted load before sizing PV, battery, generator and tariff outputs.">
                    <div className="grid gap-3 md:grid-cols-2">
                      <NumberField register={form.register} name="targetNetworkLossPercent" label="Target network loss" unit="%" step="0.1" error={errorFor("targetNetworkLossPercent")} />
                      <div className="border border-line bg-white p-3 text-sm leading-6 text-muted">This percentage is converted into the internal network loss factor used by the sizing and financial engines.</div>
                    </div>
                  </LoadGroup>
                </div>
              </InputSection>
              ) : null}
              {activeInputStep === "grid" ? (
              <InputSection eyebrow="6. Optimization" title="Optimization" description="Choose the design objective and constraints that should govern the microgrid recommendation after Calculate.">
                <div className="grid gap-4 xl:grid-cols-2">
                  <LoadGroup title="Objective" description="Select the primary optimization goal for the submitted microgrid case.">
                    <SelectField register={form.register} name="optimizationObjective" label="Objective function" error={errorFor("optimizationObjective")}>
                      <option value="lowest-capex">Lowest CAPEX</option>
                      <option value="lowest-tariff">Lowest Tariff</option>
                      <option value="highest-irr">Highest IRR</option>
                      <option value="highest-reliability">Highest Reliability</option>
                      <option value="lowest-lcoe">Lowest LCOE</option>
                      <option value="balanced-design">Balanced Design</option>
                    </SelectField>
                  </LoadGroup>

                  <LoadGroup title="Constraints" description="Hard planning limits used to flag or filter weak recommendations.">
                    <div className="grid gap-3 md:grid-cols-2">
                      <NumberField register={form.register} name="minRenewablePercent" label="Minimum renewable" unit="%" step="1" error={errorFor("minRenewablePercent")} />
                      <NumberField register={form.register} name="maxDieselPercent" label="Maximum diesel" unit="%" step="1" error={errorFor("maxDieselPercent")} />
                      <NumberField register={form.register} name="minReliabilityPercent" label="Minimum reliability" unit="%" step="0.5" error={errorFor("minReliabilityPercent")} />
                      <NumberField register={form.register} name="maxTariffPerKwh" label="Maximum tariff" unit="NGN/kWh" error={errorFor("maxTariffPerKwh")} />
                    </div>
                  </LoadGroup>

                  <LoadGroup title="Grid Constraint" description="Optional grid interconnection limits for weak-grid or future-grid microgrid cases.">
                    <div className="grid gap-3 md:grid-cols-2">
                      <SelectField register={form.register} name="gridMode" label="Grid mode" error={errorFor("gridMode")}>
                        <option value="isolated">Isolated</option>
                        <option value="interconnected">Interconnected</option>
                      </SelectField>
                      <SelectField register={form.register} name="exportAllowed" label="Export allowed" error={errorFor("exportAllowed")}>
                        <option value="false">No</option>
                        <option value="true">Yes</option>
                      </SelectField>
                      <NumberField register={form.register} name="gridImportLimitKw" label="Import limit" unit="kW" error={errorFor("gridImportLimitKw")} />
                      <NumberField register={form.register} name="gridExportLimitKw" label="Export limit" unit="kW" error={errorFor("gridExportLimitKw")} />
                    </div>
                  </LoadGroup>
                </div>
              </InputSection>
              ) : null}
              {activeInputStep === "engineering" ? (
              <InputSection eyebrow="4. Energy System" title="Energy system" description="Define the generation plant: PV, battery, generator and dispatch strategy. These assumptions drive sizing, dispatch, BOM, financials and warnings after Calculate.">
                <div className="grid gap-4 xl:grid-cols-2">
                  <LoadGroup title="PV" description="PV technology and yield assumptions used by the solar generation engine.">
                    <div className="grid gap-3 md:grid-cols-2">
                      <SelectField register={form.register} name="moduleType" label="Module type" error={errorFor("moduleType")}>
                        <option value="topcon">TOPCon</option>
                        <option value="mono-perc">Mono PERC</option>
                        <option value="hjt">HJT</option>
                      </SelectField>
                      <NumberField register={form.register} name="performanceRatio" label="Performance ratio" step="0.01" error={errorFor("performanceRatio")} />
                      <NumberField register={form.register} name="dcAcRatio" label="DC/AC ratio" step="0.01" error={errorFor("dcAcRatio")} />
                      <NumberField register={form.register} name="degradationPercent" label="Degradation" unit="%/yr" step="0.1" error={errorFor("degradationPercent")} />
                    </div>
                  </LoadGroup>

                  <LoadGroup title="Battery" description="Battery chemistry, usable capacity basis, reserve and lifecycle assumptions.">
                    <div className="grid gap-3 md:grid-cols-2">
                      <SelectField register={form.register} name="batteryChemistry" label="Chemistry" error={errorFor("batteryChemistry")}>
                        <option value="lfp">LFP</option>
                        <option value="nmc">NMC</option>
                        <option value="lead-acid">Lead Acid</option>
                      </SelectField>
                      <NumberField register={form.register} name="depthOfDischarge" label="DoD" step="0.01" error={errorFor("depthOfDischarge")} />
                      <NumberField register={form.register} name="reserveSoc" label="Reserve SOC" step="0.01" error={errorFor("reserveSoc")} />
                      <NumberField register={form.register} name="batteryLifetimeYears" label="Battery life" unit="years" error={errorFor("batteryLifetimeYears")} />
                      <NumberField register={form.register} name="batteryReplacementYear" label="Replacement year" unit="year" error={errorFor("batteryReplacementYear")} />
                      <NumberField register={form.register} name="autonomyDays" label="Autonomy" unit="days" step="0.25" error={errorFor("autonomyDays")} />
                    </div>
                  </LoadGroup>

                  <LoadGroup title="Generator" description="Backup generator assumptions used for reliability support, fuel exposure and lifecycle economics.">
                    <div className="grid gap-3 md:grid-cols-2">
                      <SelectField register={form.register} name="generatorEnabled" label="Generator enabled" error={errorFor("generatorEnabled")}>
                        <option value="true">Yes</option>
                        <option value="false">No</option>
                      </SelectField>
                      <NumberField register={form.register} name="dieselPricePerLitre" label="Fuel price" unit="NGN/L" error={errorFor("dieselPricePerLitre")} />
                      <NumberField register={form.register} name="fuelConsumption" label="Fuel consumption" unit="L/kWh" step="0.01" error={errorFor("fuelConsumption")} />
                      <NumberField register={form.register} name="generatorAutoStartSoc" label="Auto start SOC" step="0.01" error={errorFor("generatorAutoStartSoc")} />
                      <NumberField register={form.register} name="generatorAutoStopSoc" label="Auto stop SOC" step="0.01" error={errorFor("generatorAutoStopSoc")} />
                      <NumberField register={form.register} name="powerFactor" label="Generator power factor" step="0.01" error={errorFor("powerFactor")} />
                    </div>
                  </LoadGroup>

                  <LoadGroup title="Dispatch Strategy" description="Operating priority for PV, battery, grid and generator dispatch.">
                    <div className="grid gap-3 md:grid-cols-2">
                      <SelectField register={form.register} name="dispatchStrategy" label="Dispatch strategy" error={errorFor("dispatchStrategy")}>
                        <option value="pv-first">PV First</option>
                        <option value="battery-first">Battery First</option>
                        <option value="diesel-reduction">Diesel Reduction</option>
                        <option value="reliability-first">Reliability First</option>
                        <option value="economic-dispatch">Economic Dispatch</option>
                      </SelectField>
                      <NumberField register={form.register} name="inverterSafetyFactor" label="Inverter reserve" step="0.05" error={errorFor("inverterSafetyFactor")} />
                      <NumberField register={form.register} name="acceptableUnmetLoadPercent" label="Acceptable unmet load" unit="%" step="0.1" error={errorFor("acceptableUnmetLoadPercent")} />
                      <NumberField register={form.register} name="reserveMarginPercent" label="Reserve margin" unit="%" step="1" error={errorFor("reserveMarginPercent")} />
                    </div>
                  </LoadGroup>
                </div>
              </InputSection>
              ) : null}
              {activeInputStep === "financial" ? (
              <InputSection eyebrow="5. Tariff & Revenue" title="Tariff and revenue" description="Define the microgrid revenue model by customer class, collections, connection fees and revenue growth assumptions.">
                <div className="grid gap-4 xl:grid-cols-2">
                  <LoadGroup title="Tariffs" description="Customer-class tariffs feed annual revenue, LCOE, payback, required tariff and viability warnings.">
                    <div className="grid gap-3 md:grid-cols-2">
                      <NumberField register={form.register} name="residentialTariffPerKwh" label="Residential tariff" unit="NGN/kWh" error={errorFor("residentialTariffPerKwh")} />
                      <NumberField register={form.register} name="commercialTariffPerKwh" label="Commercial tariff" unit="NGN/kWh" error={errorFor("commercialTariffPerKwh")} />
                      <NumberField register={form.register} name="institutionalTariffPerKwh" label="Institutional tariff" unit="NGN/kWh" error={errorFor("institutionalTariffPerKwh")} />
                      <NumberField register={form.register} name="anchorLoadTariffPerKwh" label="Anchor load tariff" unit="NGN/kWh" error={errorFor("anchorLoadTariffPerKwh")} />
                    </div>
                  </LoadGroup>

                  <LoadGroup title="Collection Efficiency" description="Collection efficiency is reduced by the default rate before revenue is submitted.">
                    <SelectField register={form.register} name="collectionEfficiency" label="Collection efficiency" error={errorFor("collectionEfficiency")}>
                      <option value={1}>100%</option>
                      <option value={0.98}>98%</option>
                      <option value={0.95}>95%</option>
                      <option value={0.85}>85%</option>
                    </SelectField>
                  </LoadGroup>

                  <LoadGroup title="Connection Fees" description="Connection and meter fees are treated as first-year connection revenue for the submitted project.">
                    <div className="grid gap-3 md:grid-cols-2">
                      <NumberField register={form.register} name="meterFee" label="Meter fee" unit="NGN/customer" error={errorFor("meterFee")} />
                      <NumberField register={form.register} name="connectionCharge" label="Connection charge" unit="NGN/customer" error={errorFor("connectionCharge")} />
                    </div>
                  </LoadGroup>

                  <LoadGroup title="Revenue Assumptions" description="Growth and default assumptions shape the revenue forecast and project viability view.">
                    <div className="grid gap-3 md:grid-cols-2">
                      <NumberField register={form.register} name="customerGrowthPercent" label="Customer growth" step="0.01" error={errorFor("customerGrowthPercent")} />
                      <NumberField register={form.register} name="revenueGrowthPercent" label="Revenue growth" step="0.01" error={errorFor("revenueGrowthPercent")} />
                      <NumberField register={form.register} name="defaultRatePercent" label="Default rate" step="0.01" error={errorFor("defaultRatePercent")} />
                      <NumberField register={form.register} name="discountRate" label="Discount rate" step="0.01" error={errorFor("discountRate")} />
                    </div>
                  </LoadGroup>
                </div>
              </InputSection>
              ) : null}
            </div>
            <aside className="h-fit border border-line bg-slate-50 p-4 shadow-sm xl:sticky xl:top-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Calculate</div>
              <h3 className="mt-2 text-xl font-semibold text-ink">Submit input phases</h3>
              <p className="mt-2 text-sm leading-6 text-muted">Site setup, community loads, distribution network, energy system, tariff assumptions and optimization settings stay in draft until you calculate.</p>
              {form.formState.isDirty ? <div className="mt-4 border border-amber-400 bg-white p-3 text-sm text-amber-900">Unsaved input changes.</div> : null}
              <div className="mt-5 grid gap-3">
                <button type="submit" className="border border-juneko-green bg-juneko-green px-4 py-2 text-sm font-semibold text-white">Calculate</button>
                <button type="button" onClick={handleReset} className="border border-line bg-white px-4 py-2 text-sm font-semibold text-ink">Reset</button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!previousInputStep}
                  onClick={() => previousInputStep && setActiveInputStep(previousInputStep.id)}
                  className="border border-line bg-white px-3 py-2 text-xs font-semibold uppercase text-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={!nextInputStep}
                  onClick={() => nextInputStep && setActiveInputStep(nextInputStep.id)}
                  className="border border-line bg-white px-3 py-2 text-xs font-semibold uppercase text-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
              <div className="mt-5 grid gap-3 border-t border-line pt-5">
                <InfoRow label="Submitted state" value={project.setup.state} />
                <InfoRow label="Database PSH" value={`${submittedSolar.peakSunHours} h/day`} />
                <InfoRow label="Manual PSH used" value={project.setup.peakSunHoursOverride ? `${project.setup.peakSunHoursOverride} h/day` : "No"} />
                <InfoRow label="Tariff tested" value={`${money(project.financial.targetTariffPerKwh)}/kWh`} />
              </div>
            </aside>
          </div>
        </form>
      </section>

      <section id="results" className="grid gap-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Results</div>
            <h2 className="mt-1 text-xl font-semibold text-ink">Submitted microgrid case</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">Results update after Calculate. Review sizing, dispatch, optimization, BOM, financials, warnings and report outputs from the submitted case.</p>
          </div>
          <div className="grid gap-1 text-sm xl:min-w-[240px]">
            <InfoRow label="Project" value={project.setup.name} />
            <InfoRow label="Last calculated" value={calculatedTime} />
          </div>
        </div>
        <WorkflowTabs items={resultTabs} activeId={activeResultTab} onChange={setActiveResultTab} />

        {activeResultTab === "sizing" ? (
          <div id="sizing" className="grid gap-5">
            <section className="border border-line bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-juneko-green">Sizing result</div>
                  <h2 className="mt-1 text-xl font-semibold text-ink">Recommended microgrid system</h2>
                  <p className="mt-2 max-w-4xl text-sm leading-6 text-muted">
                    Equipment sizes below come from the submitted community load, solar resource, distribution network and reliability target.
                  </p>
                </div>
                <div className="grid min-w-[260px] gap-2 border border-line bg-slate-50 p-3">
                  <InfoRow label="Daily demand" value={`${formatNumber(load.dailyEnergyKwh)} kWh/day`} />
                  <InfoRow label="Peak demand" value={`${load.peakDemandKw} kW`} />
                  <InfoRow label="Target reliability" value={`${reliabilityTarget}%`} />
                </div>
              </div>
            </section>
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
              <MetricCard label="PV Array" value={`${sizing.pvKwp} kWp`} detail={`${formatNumber(sizing.pvAnnualGenerationKwh)} kWh/year`} tone="green" />
              <MetricCard label="Battery" value={formatStorage(sizing.batteryNominalKwh)} detail={`${formatStorage(sizing.batteryUsableKwh)} usable`} />
              <MetricCard label="Generator" value={`${sizing.generatorKva} kVA`} detail={`${formatNumber(dispatch.dieselLitres)} L/year`} tone="gold" />
              <MetricCard label="PCS / Inverter" value={`${sizing.inverterKw} kW`} detail="Peak plus reserve margin" />
              <MetricCard label="Transformers" value={`${network.transformerCount} x ${network.transformerSizeKva} kVA`} detail={`${network.transformerLoadingPercent}% loading`} tone="blue" />
              <MetricCard label="Network Length" value={`${networkLengthKm} km`} detail={`${network.conductorType} conductor`} />
            </section>
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              <MetricCard label="Reliability" value={`${dispatch.reliability}%`} detail={`${formatNumber(dispatch.unmetLoadKwh)} kWh/year unmet`} tone={dispatch.reliability >= reliabilityTarget ? "green" : "gold"} />
              <MetricCard label="Renewable Fraction" value={`${dispatch.renewableFraction}%`} detail={`${formatNumber(dispatch.generatorKwh)} kWh backup`} tone="green" />
              <MetricCard label="Required Tariff" value={`${money(bomFinancial.requiredTariff)}/kWh`} detail={`Target ${money(project.financial.targetTariffPerKwh)}/kWh`} tone="blue" />
              <MetricCard label="LCOE" value={`${money(bomFinancial.lcoe)}/kWh`} detail="BOM-backed lifecycle cost" />
              <MetricCard label="IRR" value={`${bomFinancial.irr}%`} detail={`${bomFinancial.paybackYears} year payback`} />
            </section>
            <section className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
              <ChartCard title="Community Load Profile"><LoadProfileChart data={load.profile24h} /></ChartCard>
              <ChartCard title="Energy Mix"><EnergyMixChart renewableFraction={dispatch.renewableFraction} /></ChartCard>
            </section>
            <section className="grid gap-5 xl:grid-cols-3">
              <InfoPanel title="Distribution Network">
                <InfoRow label="LV network length" value={`${network.lvNetworkLengthKm} km`} />
                <InfoRow label="Pole count estimate" value={`${network.poleCount}`} />
                <InfoRow label="Conductor" value={network.conductorType} />
                <InfoRow label="Annual network losses" value={`${formatNumber(network.distributionLossKwhYear)} kWh/year`} />
              </InfoPanel>
              <InfoPanel title="Grid Interconnection">
                <InfoRow label="Mode" value={network.gridMode} />
                <InfoRow label="Import limit" value={`${network.gridImportLimitKw} kW`} />
                <InfoRow label="Export limit" value={`${network.gridExportLimitKw} kW`} />
                <InfoRow label="Grid import" value={`${formatNumber(dispatch.gridImportKwh)} kWh/year`} />
              </InfoPanel>
              <InfoPanel title="Revenue Quality">
                <InfoRow label="Annual revenue" value={money(financial.annualRevenue)} />
                <InfoRow label="Collection losses" value={money(financial.collectionLosses)} />
                <InfoRow label="NPV" value={money(financial.npv)} />
                <InfoRow label="IRR" value={`${financial.irr}%`} />
              </InfoPanel>
            </section>
          </div>
        ) : null}

        {activeResultTab === "dispatch" ? (
          <div className="grid gap-5">
            <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
              <ChartCard title="24-hour Microgrid Dispatch"><DispatchStackChart data={dispatch.hourly} /></ChartCard>
              <ChartCard title="Battery State of Charge"><BatterySocChart data={dispatch.hourly} /></ChartCard>
            </section>
            <section className="grid gap-5 xl:grid-cols-2">
              <ChartCard title="Transformer Loading"><TransformerLoadingChart network={network} /></ChartCard>
              <ChartCard title="Generator Runtime & Grid Support"><GeneratorRuntimeChart data={dispatch.hourly} /></ChartCard>
            </section>
          </div>
        ) : null}

        {activeResultTab === "optimization" ? (
          <div id="optimization" className="grid gap-5">
            <section className="border border-line bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Optimization mode</div>
                  <h2 className="mt-1 text-xl font-semibold">Microgrid design alternatives</h2>
                  <p className="mt-2 max-w-4xl text-sm leading-6 text-muted">Compare lower CAPEX, balanced and higher reliability options before selecting the submitted case.</p>
                </div>
                <div className="grid min-w-[280px] gap-2 border border-line bg-slate-50 p-3 text-sm">
                  <InfoRow label="Objective" value={formatObjective(project.microgrid?.optimizationObjective)} />
                  <InfoRow label="Winning score" value={`${best.score}/100`} />
                  <InfoRow label="PV / BESS / Gen" value={`${best.sizing.pvKwp} kWp / ${best.sizing.batteryNominalKwh} kWh / ${best.sizing.generatorKva} kVA`} />
                  <InfoRow label="LCOE" value={`${money(best.lcoe)}/kWh`} />
                  <InfoRow label="Diesel" value={`${formatNumber(best.dieselLitres)} L/year`} />
                  <InfoRow label="Constraints" value={`${project.microgrid?.minRenewablePercent ?? 0}% RE min / ${money(project.microgrid?.maxTariffPerKwh ?? 0)}/kWh max`} />
                </div>
              </div>
            </section>
            <section className="border border-line bg-white p-4 shadow-sm">
              <h3 className="text-sm font-semibold text-ink">Alternative design matrix</h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[840px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-line bg-slate-50 text-left text-[11px] uppercase tracking-[0.08em] text-muted">
                      <th className="px-3 py-2">Option</th>
                      <th className="px-3 py-2">PV</th>
                      <th className="px-3 py-2">Battery</th>
                      <th className="px-3 py-2">Generator</th>
                      <th className="px-3 py-2">Tariff</th>
                      <th className="px-3 py-2">LCOE</th>
                      <th className="px-3 py-2">Reliability</th>
                      <th className="px-3 py-2">Recommendation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {optimization.slice(0, 3).map((option, index) => (
                      <tr key={`${option.rank}-${option.pvMultiplier}-${option.batteryMultiplier}-${option.generatorMultiplier}`} className="border-b border-line last:border-0">
                        <td className="px-3 py-3 font-semibold">{index === 0 ? "Recommended" : `Alternative ${index + 1}`}</td>
                        <td className="px-3 py-3">{option.sizing.pvKwp} kWp</td>
                        <td className="px-3 py-3">{formatStorage(option.sizing.batteryNominalKwh)}</td>
                        <td className="px-3 py-3">{option.sizing.generatorKva} kVA</td>
                        <td className="px-3 py-3">{money(option.lcoe * 1.15)}/kWh</td>
                        <td className="px-3 py-3">{money(option.lcoe)}/kWh</td>
                        <td className="px-3 py-3">{option.reliability}%</td>
                        <td className="px-3 py-3 text-muted">{option.constraintViolations.length ? option.constraintViolations.join(", ") : "Meets current constraints"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            <section className="grid gap-5 xl:grid-cols-2">
              <ChartCard title="LCOE vs Renewable Fraction"><OptimizationTradeoffChart data={optimization} /></ChartCard>
              <ChartCard title="Battery vs Diesel Tradeoff"><DieselBatteryTradeoffChart data={optimization} /></ChartCard>
            </section>
            <OptimizationResultsTable data={optimization} />
          </div>
        ) : null}

        {activeResultTab === "bom" ? (
          <div id="bom" className="grid gap-5">
            <section className="grid gap-5 xl:grid-cols-2">
              <BomSummaryTable title="Generation equipment" lines={generationBomLines} />
              <BomSummaryTable title="Distribution and BOS" lines={distributionBomLines} />
            </section>
            <ProfessionalBomTable bom={bom} title="Microgrid bill of materials" />
          </div>
        ) : null}

        {activeResultTab === "financials" ? (
          <div id="financials" className="grid gap-5">
            <section className="border border-line bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-juneko-green">BOM-backed financials</div>
                  <h2 className="mt-1 text-xl font-semibold text-ink">Microgrid economic snapshot</h2>
                  <p className="mt-2 max-w-4xl text-sm leading-6 text-muted">CAPEX, LCOE, tariff and payback use the active Microgrid BOM total as the equipment cost basis.</p>
                </div>
                <button type="button" onClick={() => showResultTab("bom")} className="rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-juneko-green shadow-sm">Open BOM</button>
              </div>
            </section>
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
              <MetricCard label="BOM CAPEX" value={money(bomFinancial.capex.total)} detail={`BOM subtotal ${money(bom.totals.equipmentSubtotal)}`} />
              <MetricCard label="Annual OPEX" value={money(bomFinancial.annualOpex)} detail={`Diesel ${money(bomFinancial.dieselCost)}`} tone="gold" />
              <MetricCard label="Annual revenue" value={money(bomFinancial.annualRevenue)} detail={`Losses ${money(bomFinancial.collectionLosses)}`} tone="green" />
              <MetricCard label="Payback" value={`${bomFinancial.paybackYears} yrs`} detail={`EBITDA ${money(bomFinancial.ebitda)}`} />
              <MetricCard label="NPV" value={money(bomFinancial.npv)} detail={`IRR ${bomFinancial.irr}%`} tone={bomFinancial.npv >= 0 ? "green" : "gold"} />
              <MetricCard label="Required tariff" value={`${money(bomFinancial.requiredTariff)}/kWh`} detail={`Target ${money(project.financial.targetTariffPerKwh)}/kWh`} tone="blue" />
            </section>
            <section className="grid gap-5 xl:grid-cols-2">
              <ChartCard title="Village Demand Growth"><VillageGrowthChart data={growth} /></ChartCard>
              <ChartCard title="Tariff Sensitivity"><TariffSensitivityChart requiredTariff={bomFinancial.requiredTariff} /></ChartCard>
            </section>
            <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
              <ChartCard title="Revenue vs OPEX Forecast"><RevenueForecastChart data={revenueForecast} /></ChartCard>
              <section className="border border-line bg-white p-4 shadow-sm">
                <h2 className="text-sm font-semibold text-ink">Microgrid Warnings & Recommendations</h2>
                <div className="mt-4 grid gap-2">
                  {warnings.length ? warnings.map((warning) => <WarningBadge key={warning.message} warning={warning} />) : (
                    <div className="border border-line bg-white px-3 py-2 text-sm text-muted">No critical sizing warnings.</div>
                  )}
                </div>
                <div className="mt-5 border border-line bg-slate-50 p-3 text-sm leading-6 text-muted">Validate distribution route length, conductor sizing, transformer locations, anchor-customer agreements, collection efficiency and NERC/state mini-grid requirements before final investment decision.</div>
              </section>
            </section>
          </div>
        ) : null}

        {activeResultTab === "warnings" ? (
          <div className="grid gap-5">
            <section className="border border-line bg-white p-4 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Warnings</div>
              <h2 className="mt-1 text-xl font-semibold text-ink">Microgrid validation checks</h2>
              <p className="mt-2 max-w-4xl text-sm leading-6 text-muted">Reliability, tariff, transformer loading, network losses and collection assumptions should be reviewed before using the result for procurement or investment decisions.</p>
            </section>
            <ValidationTable title="Reliability warnings" rows={microgridValidationRows.filter((row) => row.group === "Reliability")} />
            <ValidationTable title="Network warnings" rows={microgridValidationRows.filter((row) => row.group === "Network")} />
            <ValidationTable title="Commercial warnings" rows={microgridValidationRows.filter((row) => row.group === "Commercial")} />
            <section className="border border-line bg-white p-4 shadow-sm">
              <h3 className="text-sm font-semibold text-ink">Engine warnings</h3>
              <div className="mt-4 grid gap-2">
                {warnings.length ? warnings.map((warning) => <WarningBadge key={warning.message} warning={warning} />) : (
                  <div className="border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900">No critical sizing warnings for the submitted microgrid case.</div>
                )}
              </div>
            </section>
          </div>
        ) : null}

        {activeResultTab === "report" ? (
          <section id="report" className="grid gap-5">
            <section className="border border-line bg-white p-4 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Technical Summary</div>
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <h2 className="mt-1 text-xl font-semibold text-ink">{project.setup.name}</h2>
                  <p className="mt-2 max-w-4xl text-sm leading-6 text-muted">
                    Recommended microgrid for {project.setup.community}, {project.setup.state}: {sizing.pvKwp} kWp PV, {formatStorage(sizing.batteryNominalKwh)} BESS,
                    {sizing.inverterKw} kW PCS/inverter, {sizing.generatorKva} kVA backup generator and {networkLengthKm} km distribution network.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => window.print()} className="border border-juneko-green bg-juneko-green px-3 py-2 text-sm font-semibold text-white">Export PDF</button>
                  <button type="button" onClick={() => downloadMicrogridCsv(project.setup.name, sizing, dispatch, bomFinancial)} className="border border-line bg-white px-3 py-2 text-sm font-semibold text-ink">Export Excel</button>
                </div>
              </div>
            </section>
            <section className="grid gap-5 xl:grid-cols-2">
              <ReportSection title="Executive Summary">
                <ReportLine label="Recommended PV" value={`${sizing.pvKwp} kWp`} />
                <ReportLine label="Recommended battery" value={formatStorage(sizing.batteryNominalKwh)} />
                <ReportLine label="Generator" value={`${sizing.generatorKva} kVA`} />
                <ReportLine label="Reliability" value={`${dispatch.reliability}%`} />
                <ReportLine label="Required tariff" value={`${money(bomFinancial.requiredTariff)}/kWh`} />
              </ReportSection>
              <ReportSection title="Technical Summary">
                <ReportLine label="Architecture" value="PV + Battery + Generator + Distribution Network" />
                <ReportLine label="PCS/Inverter" value={`${sizing.inverterKw} kW`} />
                <ReportLine label="Transformers" value={`${network.transformerCount} x ${network.transformerSizeKva} kVA`} />
                <ReportLine label="Network" value={`${networkLengthKm} km, ${network.conductorType}`} />
              </ReportSection>
              <ReportSection title="Dispatch Summary">
                <ReportLine label="PV served" value={`${formatNumber(dispatch.pvServedKwh)} kWh/year`} />
                <ReportLine label="Battery served" value={`${formatNumber(dispatch.batteryServedKwh)} kWh/year`} />
                <ReportLine label="Generator" value={`${formatNumber(dispatch.generatorKwh)} kWh/year`} />
                <ReportLine label="Unmet load" value={`${formatNumber(dispatch.unmetLoadKwh)} kWh/year`} />
              </ReportSection>
              <ReportSection title="Financial Summary">
                <ReportLine label="BOM CAPEX" value={money(bomFinancial.capex.total)} />
                <ReportLine label="Annual revenue" value={money(bomFinancial.annualRevenue)} />
                <ReportLine label="LCOE" value={`${money(bomFinancial.lcoe)}/kWh`} />
                <ReportLine label="IRR / Payback" value={`${bomFinancial.irr}% / ${bomFinancial.paybackYears} years`} />
              </ReportSection>
              <ReportSection title="Distribution Summary">
                <ReportLine label="LV network" value={`${network.lvNetworkLengthKm} km`} />
                <ReportLine label="Pole count" value={`${network.poleCount}`} />
                <ReportLine label="Losses" value={`${formatNumber(network.distributionLossKwhYear)} kWh/year`} />
                <ReportLine label="Transformer loading" value={`${network.transformerLoadingPercent}%`} />
              </ReportSection>
              <ReportSection title="Warnings">
                <ReportLine label="Warnings" value={warnings.length ? `${warnings.length} active warning(s) or recommendations` : "No critical sizing warnings for this submitted case"} />
                <ReportLine label="Next review" value="Validate route survey, transformer placement, customer tiers, tariff approval and collection plan." />
              </ReportSection>
            </section>
          </section>
        ) : null}
      </section>
    </div>
  );
}

function WorkflowTabs<T extends string>({ items, activeId, onChange }: { items: readonly { id: T; label: string }[]; activeId: T; onChange: (id: T) => void }) {
  return (
    <nav className="border border-line bg-white p-2 shadow-sm">
      <div className="flex gap-2 overflow-x-auto">
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              aria-pressed={isActive}
              className={`whitespace-nowrap border px-3 py-1.5 text-xs font-semibold uppercase transition ${
                isActive ? "border-juneko-green bg-white text-juneko-green" : "border-transparent text-muted hover:border-line hover:text-juneko-green"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function InputSection({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="border border-line bg-white p-4 shadow-sm">
      <div className="mb-4">
        <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{eyebrow}</div>
        <h3 className="mt-1 text-lg font-semibold text-ink">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
      </div>
      <div className="grid gap-4">{children}</div>
    </section>
  );
}

function LoadGroup({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="border border-line bg-slate-50 p-4">
      <div className="mb-4">
        <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">{title}</h4>
        <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}

function InfoPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-line bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <div className="mt-3 grid gap-3">{children}</div>
    </section>
  );
}

function BomSummaryTable({ title, lines }: { title: string; lines: BomLineItem[] }) {
  return (
    <section className="border border-line bg-white p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-slate-50 text-left text-[11px] uppercase tracking-[0.08em] text-muted">
              <th className="px-3 py-2">Item</th>
              <th className="px-3 py-2">Qty</th>
              <th className="px-3 py-2">Capacity</th>
              <th className="px-3 py-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line.id} className="border-b border-line last:border-0">
                <td className="px-3 py-3 font-semibold">{line.item}</td>
                <td className="px-3 py-3">{formatNumber(line.quantity)} {line.unit}</td>
                <td className="px-3 py-3 text-muted">{line.installedCapacity ?? line.section}</td>
                <td className="px-3 py-3 font-semibold">{money(line.quantity * line.unitCost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ValidationTable({ title, rows }: { title: string; rows: ValidationRow[] }) {
  return (
    <section className="border border-line bg-white p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-slate-50 text-left text-[11px] uppercase tracking-[0.08em] text-muted">
              <th className="px-3 py-2">Check</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Engineering note</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.group}-${row.check}`} className="border-b border-line last:border-0">
                <td className="px-3 py-3 font-semibold">{row.check}</td>
                <td className="px-3 py-3"><StatusPill status={row.status} /></td>
                <td className="px-3 py-3 text-muted">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone = status === "Pass" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : status === "Critical" ? "border-red-200 bg-red-50 text-red-900" : "border-amber-200 bg-amber-50 text-amber-900";
  return <span className={`inline-flex border px-2 py-1 text-xs font-semibold ${tone}`}>{status}</span>;
}

function ReportSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-line bg-white p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <div className="mt-3 grid gap-3">{children}</div>
    </section>
  );
}

function formatStorage(kwh: number) {
  if (kwh >= 1000) return `${roundValue(kwh / 1000, 2)} MWh`;
  return `${roundValue(kwh)} kWh`;
}

function roundValue(value: number, digits = 2) {
  return Number(value.toFixed(digits));
}

function downloadMicrogridCsv(projectName: string, sizing: SizingResult, dispatch: DispatchResult, financial: BomBackedFinancials) {
  const rows = [
    ["Metric", "Value"],
    ["Project", projectName],
    ["PV", `${sizing.pvKwp} kWp`],
    ["Battery", formatStorage(sizing.batteryNominalKwh)],
    ["Inverter", `${sizing.inverterKw} kW`],
    ["Generator", `${sizing.generatorKva} kVA`],
    ["Reliability", `${dispatch.reliability}%`],
    ["Renewable Fraction", `${dispatch.renewableFraction}%`],
    ["BOM CAPEX", money(financial.capex.total)],
    ["LCOE", `${money(financial.lcoe)}/kWh`],
    ["Required Tariff", `${money(financial.requiredTariff)}/kWh`],
    ["Payback", `${financial.paybackYears} years`],
    ["IRR", `${financial.irr}%`]
  ];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${projectName.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-microgrid-report.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function formatObjective(objective?: string) {
  const labels: Record<string, string> = {
    "lowest-capex": "Lowest CAPEX",
    "lowest-tariff": "Lowest Tariff",
    "highest-irr": "Highest IRR",
    "highest-reliability": "Highest Reliability",
    "lowest-lcoe": "Lowest LCOE",
    "balanced-design": "Balanced Design"
  };
  return labels[objective ?? "balanced-design"] ?? "Balanced Design";
}

function ReportLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-slate-50 p-3">
      <div className="text-[11px] font-semibold uppercase text-muted">{label}</div>
      <div className="mt-1 text-sm font-semibold leading-6 text-ink">{value}</div>
    </div>
  );
}

type FieldProps = { register: UseFormRegister<MicrogridFormInput>; name: Path<MicrogridFormInput>; label: string; unit?: string; error?: string };

function TextField({ register, name, label, error }: FieldProps) {
  return (
    <label className="grid gap-1.5">
      <span className="text-xs font-semibold uppercase text-muted">{label}</span>
      <input {...register(name)} className="h-9 border border-line bg-white px-2 text-sm outline-none focus:border-juneko-green" />
      {error ? <span className="text-xs font-semibold text-red-700">{error}</span> : null}
    </label>
  );
}

function NumberField({ register, name, label, unit, step = "1", placeholder, error }: FieldProps & { step?: string; placeholder?: string }) {
  const field = register(name);
  const inputRef = useRef<HTMLInputElement | null>(null);

  function stepValue(direction: "up" | "down") {
    const input = inputRef.current;
    if (!input) return;
    if (direction === "up") {
      input.stepUp();
    } else {
      input.stepDown();
    }
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  return (
    <label className="grid min-w-0 gap-1.5">
      <span className="flex min-w-0 items-center justify-between gap-2 text-xs font-semibold uppercase text-muted">
        <span className="truncate">{label}</span>
        {unit ? <span className="shrink-0 whitespace-nowrap font-medium normal-case text-muted/70">{unit}</span> : null}
      </span>
      <span className="grid grid-cols-[1fr_28px] overflow-hidden border border-line bg-white focus-within:border-juneko-green">
        <input
          {...field}
          ref={(element) => {
            field.ref(element);
            inputRef.current = element;
          }}
          type="number"
          step={step}
          placeholder={placeholder}
          className="h-9 min-w-0 border-0 bg-white px-2 text-sm outline-none"
        />
        <span className="grid border-l border-line">
          <button type="button" aria-label={`Increase ${label}`} onClick={() => stepValue("up")} className="h-[18px] border-b border-line bg-slate-50 text-[9px] leading-none text-muted hover:bg-white hover:text-juneko-green">▲</button>
          <button type="button" aria-label={`Decrease ${label}`} onClick={() => stepValue("down")} className="h-[18px] bg-slate-50 text-[9px] leading-none text-muted hover:bg-white hover:text-juneko-green">▼</button>
        </span>
      </span>
      {error ? <span className="text-xs font-semibold text-red-700">{error}</span> : null}
    </label>
  );
}

function SelectField({ register, name, label, unit, error, children }: FieldProps & { children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span className="flex items-center justify-between gap-2 text-xs font-semibold uppercase text-muted"><span>{label}</span>{unit ? <span className="font-medium normal-case text-muted/70">{unit}</span> : null}</span>
      <select {...register(name)} className="h-9 border border-line bg-white px-2 text-sm outline-none focus:border-juneko-green">{children}</select>
      {error ? <span className="text-xs font-semibold text-red-700">{error}</span> : null}
    </label>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-white p-2">
      <div className="text-[11px] font-semibold uppercase text-muted">{label}</div>
      <div className="mt-1 truncate text-sm font-semibold text-ink">{value}</div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-muted">{label}</span>
      <strong className="max-w-[58%] text-right text-sm">{value}</strong>
    </div>
  );
}
