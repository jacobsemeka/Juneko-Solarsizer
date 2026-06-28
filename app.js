const discos = {
  AEDC: { name: "Abuja Electricity Distribution Company", short: "Abuja DisCo", states: ["FCT", "Kogi", "Nasarawa", "Niger"], reliability: 0.5 },
  BEDC: { name: "Benin Electricity Distribution Company", short: "Benin DisCo", states: ["Delta", "Edo", "Ekiti", "Ondo"], reliability: 0.46 },
  EEDC: { name: "Enugu Electricity Distribution Company", short: "Enugu DisCo", states: ["Abia", "Anambra", "Ebonyi", "Enugu", "Imo"], reliability: 0.44 },
  EKEDC: { name: "Eko Electricity Distribution Company", short: "Eko DisCo", states: ["Lagos", "Ogun"], reliability: 0.62 },
  IBEDC: { name: "Ibadan Electricity Distribution Company", short: "Ibadan DisCo", states: ["Kwara", "Ogun", "Osun", "Oyo"], reliability: 0.48 },
  IKEDC: { name: "Ikeja Electric", short: "Ikeja Electric", states: ["Lagos"], reliability: 0.65 },
  JEDC: { name: "Jos Electricity Distribution Company", short: "Jos DisCo", states: ["Bauchi", "Benue", "Gombe", "Plateau"], reliability: 0.4 },
  KAEDCO: { name: "Kaduna Electric", short: "Kaduna Electric", states: ["Kaduna", "Kebbi", "Sokoto", "Zamfara"], reliability: 0.39 },
  KEDCO: { name: "Kano Electricity Distribution Company", short: "Kano DisCo", states: ["Jigawa", "Kano", "Katsina"], reliability: 0.42 },
  PHED: { name: "Port Harcourt Electricity Distribution Company", short: "Port Harcourt DisCo", states: ["Akwa Ibom", "Bayelsa", "Cross River", "Rivers"], reliability: 0.43 },
  YEDC: { name: "Yola Electricity Distribution Company", short: "Yola DisCo", states: ["Adamawa", "Borno", "Taraba", "Yobe"], reliability: 0.36 },
  APLE: { name: "Aba Power Limited Electric", short: "Aba Power", states: ["Abia"], reliability: 0.58 }
};

const states = [
  ["Abia", "Umuahia", "South East", 4.6, ["EEDC", "APLE"]],
  ["Adamawa", "Yola", "North East", 5.8, ["YEDC"]],
  ["Akwa Ibom", "Uyo", "South South", 4.4, ["PHED"]],
  ["Anambra", "Awka", "South East", 4.7, ["EEDC"]],
  ["Bauchi", "Bauchi", "North East", 5.9, ["JEDC"]],
  ["Bayelsa", "Yenagoa", "South South", 4.1, ["PHED"]],
  ["Benue", "Makurdi", "North Central", 5.2, ["JEDC"]],
  ["Borno", "Maiduguri", "North East", 6.2, ["YEDC"]],
  ["Cross River", "Calabar", "South South", 4.3, ["PHED"]],
  ["Delta", "Asaba", "South South", 4.5, ["BEDC"]],
  ["Ebonyi", "Abakaliki", "South East", 4.8, ["EEDC"]],
  ["Edo", "Benin City", "South South", 4.6, ["BEDC"]],
  ["Ekiti", "Ado Ekiti", "South West", 4.9, ["BEDC"]],
  ["Enugu", "Enugu", "South East", 4.8, ["EEDC"]],
  ["FCT", "Abuja", "North Central", 5.5, ["AEDC"]],
  ["Gombe", "Gombe", "North East", 5.9, ["JEDC"]],
  ["Imo", "Owerri", "South East", 4.6, ["EEDC"]],
  ["Jigawa", "Dutse", "North West", 6.0, ["KEDCO"]],
  ["Kaduna", "Kaduna", "North West", 5.7, ["KAEDCO"]],
  ["Kano", "Kano", "North West", 5.9, ["KEDCO"]],
  ["Katsina", "Katsina", "North West", 6.1, ["KEDCO"]],
  ["Kebbi", "Birnin Kebbi", "North West", 5.9, ["KAEDCO"]],
  ["Kogi", "Lokoja", "North Central", 5.2, ["AEDC"]],
  ["Kwara", "Ilorin", "North Central", 5.3, ["IBEDC"]],
  ["Lagos", "Ikeja", "South West", 4.5, ["IKEDC", "EKEDC"]],
  ["Nasarawa", "Lafia", "North Central", 5.4, ["AEDC"]],
  ["Niger", "Minna", "North Central", 5.5, ["AEDC"]],
  ["Ogun", "Abeokuta", "South West", 4.7, ["IBEDC", "EKEDC"]],
  ["Ondo", "Akure", "South West", 4.7, ["BEDC"]],
  ["Osun", "Osogbo", "South West", 4.8, ["IBEDC"]],
  ["Oyo", "Ibadan", "South West", 4.9, ["IBEDC"]],
  ["Plateau", "Jos", "North Central", 5.6, ["JEDC"]],
  ["Rivers", "Port Harcourt", "South South", 4.2, ["PHED"]],
  ["Sokoto", "Sokoto", "North West", 6.1, ["KAEDCO"]],
  ["Taraba", "Jalingo", "North East", 5.6, ["YEDC"]],
  ["Yobe", "Damaturu", "North East", 6.1, ["YEDC"]],
  ["Zamfara", "Gusau", "North West", 6.0, ["KAEDCO"]]
].map(([name, capital, zone, sun, utilityCodes]) => ({ name, capital, zone, sun, utilityCodes }));

const tariffs = { A: 225, B: 120, C: 85, D: 65 };
const stateRegulators = {
  Edo: "Edo State Electricity Regulatory Commission",
  Ekiti: "Ekiti State Electricity Regulatory Bureau",
  Enugu: "Enugu State Electricity Regulatory Commission",
  Imo: "Imo State Electricity Regulatory Commission",
  Kogi: "Kogi State Electricity Regulatory Commission",
  Lagos: "Lagos State Electricity Regulatory Commission",
  Ogun: "Ogun State Electricity Regulatory Commission",
  Ondo: "Ondo State Electricity Regulatory Bureau",
  Oyo: "Oyo State Electricity Regulatory Commission"
};

const componentDb = {
  modules: [
    { id: "mod-460", name: "LONGi Hi-MO 6 460 W Mono PERC", watts: 460, unitCost: 128000, type: "Residential rooftop" },
    { id: "mod-550", name: "JA Solar 550 W Mono PERC", watts: 550, unitCost: 152000, type: "Commercial rooftop" },
    { id: "mod-580", name: "Jinko Tiger Neo 580 W N-Type", watts: 580, unitCost: 174000, type: "High-efficiency rooftop" },
    { id: "mod-610", name: "Canadian Solar 610 W TOPCon", watts: 610, unitCost: 189000, type: "C&I rooftop / ground" },
    { id: "mod-700", name: "Trina Vertex N 700 W Bifacial", watts: 700, unitCost: 238000, type: "Utility / microgrid ground mount" }
  ],
  batteries: [
    { id: "bat-2-4", name: "2.4 kWh LiFePO4 wall module", capacity: 2.4, unitCost: 780000, defaultDod: 0.9, type: "Small backup" },
    { id: "bat-5-12", name: "5.12 kWh LiFePO4 rack module", capacity: 5.12, unitCost: 1450000, defaultDod: 0.9, type: "Residential / SME" },
    { id: "bat-10-24", name: "10.24 kWh LiFePO4 cabinet", capacity: 10.24, unitCost: 2700000, defaultDod: 0.9, type: "Large home / SME" },
    { id: "bat-14-3", name: "14.3 kWh HV LFP rack module", capacity: 14.3, unitCost: 3900000, defaultDod: 0.88, type: "C&I / microgrid" },
    { id: "bat-lead-4-8", name: "4.8 kWh tubular lead-acid bank", capacity: 4.8, unitCost: 840000, defaultDod: 0.5, type: "Budget backup" }
  ],
  inverters: [
    { id: "inv-3-5", name: "3.5 kVA hybrid inverter", kva: 3.5, unitCost: 680000, phase: "single-phase" },
    { id: "inv-5", name: "5 kVA hybrid inverter", kva: 5, unitCost: 950000, phase: "single-phase" },
    { id: "inv-8", name: "8 kVA hybrid inverter", kva: 8, unitCost: 1450000, phase: "single-phase" },
    { id: "inv-10", name: "10 kVA hybrid inverter", kva: 10, unitCost: 1850000, phase: "single/three-phase" },
    { id: "inv-15", name: "15 kVA three-phase hybrid inverter", kva: 15, unitCost: 3150000, phase: "three-phase" },
    { id: "inv-30", name: "30 kVA C&I hybrid inverter", kva: 30, unitCost: 6900000, phase: "three-phase" },
    { id: "inv-50", name: "50 kVA C&I hybrid inverter", kva: 50, unitCost: 10800000, phase: "three-phase" },
    { id: "inv-100", name: "100 kVA PCS / hybrid inverter", kva: 100, unitCost: 24500000, phase: "three-phase" }
  ],
  mounting: [
    { id: "mnt-roof", name: "Aluminium rooftop rail system", unitCost: 28500, unit: "panel position" },
    { id: "mnt-ground", name: "Galvanised ground-mount structure", unitCost: 62000, unit: "panel position" },
    { id: "mnt-carport", name: "Solar carport structure", unitCost: 135000, unit: "panel position" }
  ],
  protection: [
    { id: "prot-standard", name: "Standard AC/DC protection and earthing package", multiplier: 0.055, minCost: 420000 },
    { id: "prot-premium", name: "Premium protection, ATS, SPD, metering and labelled DBs", multiplier: 0.085, minCost: 850000 },
    { id: "prot-microgrid", name: "Microgrid switchgear, feeder protection and revenue metering", multiplier: 0.12, minCost: 3200000 }
  ],
  monitoring: [
    { id: "mon-basic", name: "Basic Wi-Fi inverter monitoring", unitCost: 120000 },
    { id: "mon-pro", name: "Professional monitoring with CT energy meter", unitCost: 480000 },
    { id: "mon-microgrid", name: "Microgrid monitoring, meters and data gateway", unitCost: 1800000 }
  ]
};

const scenarioProfiles = {
  hybrid: {
    label: "Hybrid scenario",
    copy: "Balanced for unreliable grid supply with storage for evening and outage coverage.",
    pvFactor: 1.08,
    autonomyFactor: 1,
    solarShare: 0.72,
    capex: 1
  },
  offgrid: {
    label: "Off-grid scenario",
    copy: "Designed as the primary source of power with stronger storage and autonomy.",
    pvFactor: 1.22,
    autonomyFactor: 1.55,
    solarShare: 0.96,
    capex: 1.15
  },
  microgrid: {
    label: "Microgrid scenario",
    copy: "Community-scale sizing with room for diversity, distribution losses, and future growth.",
    pvFactor: 1.16,
    autonomyFactor: 1.25,
    solarShare: 0.82,
    capex: 1.22
  },
  grid: {
    label: "Grid-tied scenario",
    copy: "Optimized to reduce daytime bills while keeping storage optional and lean.",
    pvFactor: 0.9,
    autonomyFactor: 0.18,
    solarShare: 0.55,
    capex: 0.82
  }
};

const starterLoads = [
  { name: "Lights", watts: 180, qty: 1, hours: 7 },
  { name: "Fans", watts: 75, qty: 4, hours: 8 },
  { name: "Fridge/freezer", watts: 180, qty: 1, hours: 12 },
  { name: "TV + decoder", watts: 150, qty: 1, hours: 5 },
  { name: "AC or pump", watts: 1200, qty: 1, hours: 3 }
];

let currentScenario = "hybrid";
let loads = [...starterLoads];
let bomOverrides = {};
let customBomItems = [];
let customBomCounter = 1;
let latestFinancialContext = null;

const $ = (id) => document.getElementById(id);
const formatNaira = (value) => new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0
}).format(value);
const round = (value, places = 1) => Number(value.toFixed(places));

function init() {
  $("stateSelect").innerHTML = states.map((state) =>
    `<option value="${state.name}">${state.name} - ${state.capital}</option>`
  ).join("");
  $("stateSelect").value = "Lagos";
  updateDiscoOptions();
  renderComponentOptions();
  renderLoads();
  bindEvents();
  calculate();
}

function bindEvents() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      currentScenario = tab.dataset.scenario;
      document.querySelectorAll(".tab").forEach((item) => item.classList.remove("active"));
      tab.classList.add("active");
      applyScenarioDefaults();
      calculate();
    });
  });

  $("stateSelect").addEventListener("change", () => {
    updateDiscoOptions();
    calculate();
  });

  ["moduleSelect", "batterySelect", "inverterSelect", "mountingSelect", "protectionSelect", "monitoringSelect"].forEach((id) => {
    $(id).addEventListener("change", () => {
      if (id === "batterySelect") {
        const selectedBattery = componentDb.batteries.find((item) => item.id === $("batterySelect").value);
        $("dod").value = selectedBattery.defaultDod;
      }
      bomOverrides = {};
    });
  });

  $("addLoadBtn").addEventListener("click", () => {
    loads.push({ name: "New load", watts: 100, qty: 1, hours: 4 });
    renderLoads();
    calculateFromLoads();
  });

  $("printBtn").addEventListener("click", () => window.print());
  $("resetBomBtn").addEventListener("click", () => {
    bomOverrides = {};
    customBomItems = [];
    calculate();
  });
  $("addBomItemBtn").addEventListener("click", () => {
    customBomItems.push({
      id: `custom-${customBomCounter}`,
      code: `CUS-${String(customBomCounter).padStart(3, "0")}`,
      category: "Custom",
      desc: "Custom project item",
      spec: "Edit description, quantity, price and margin as needed.",
      qty: 1,
      unit: "lot",
      unitCost: 0
    });
    customBomCounter += 1;
    calculate();
  });
  ["globalMargin", "vatRate", "discountAmount"].forEach((id) => {
    $(id).addEventListener("input", () => {
      if (id === "globalMargin") {
        document.querySelectorAll(".bom-row").forEach((row) => {
          if (!("margin" in (bomOverrides[row.dataset.id] || {}))) {
            row.querySelector(".bom-margin").value = $("globalMargin").value;
          }
        });
      }
      updateBomTotals();
    });
  });

  document.querySelectorAll("input, select").forEach((input) => {
    input.addEventListener("input", calculate);
    input.addEventListener("change", calculate);
  });
}

function renderComponentOptions() {
  const option = (item, detail) => `<option value="${item.id}">${item.name} - ${detail}</option>`;
  $("moduleSelect").innerHTML = componentDb.modules.map((item) => option(item, `${item.watts} W, ${formatNaira(item.unitCost)}`)).join("");
  $("batterySelect").innerHTML = componentDb.batteries.map((item) => option(item, `${item.capacity} kWh, ${formatNaira(item.unitCost)}`)).join("");
  $("inverterSelect").innerHTML = componentDb.inverters.map((item) => option(item, `${item.kva} kVA, ${formatNaira(item.unitCost)}`)).join("");
  $("mountingSelect").innerHTML = componentDb.mounting.map((item) => option(item, `${formatNaira(item.unitCost)} / ${item.unit}`)).join("");
  $("protectionSelect").innerHTML = componentDb.protection.map((item) => option(item, item.name.includes("Microgrid") ? "estate / mini-grid" : "site package")).join("");
  $("monitoringSelect").innerHTML = componentDb.monitoring.map((item) => option(item, formatNaira(item.unitCost))).join("");
  $("moduleSelect").value = "mod-550";
  $("batterySelect").value = "bat-5-12";
  $("inverterSelect").value = "inv-5";
  $("mountingSelect").value = "mnt-roof";
  $("protectionSelect").value = "prot-standard";
  $("monitoringSelect").value = "mon-pro";
}

function updateDiscoOptions() {
  const state = states.find((item) => item.name === $("stateSelect").value);
  $("discoSelect").innerHTML = state.utilityCodes.map((code) =>
    `<option value="${code}">${discos[code].short}</option>`
  ).join("");
}

function applyScenarioDefaults() {
  if (currentScenario === "microgrid") {
    $("customerType").value = "estate";
    $("dailyDemand").value = Math.max(Number($("dailyDemand").value), 180);
    $("peakLoad").value = Math.max(Number($("peakLoad").value), 45);
    $("nightShare").value = 55;
    $("autonomy").value = 1.5;
    $("moduleSelect").value = "mod-700";
    $("batterySelect").value = "bat-14-3";
    $("inverterSelect").value = "inv-50";
    $("mountingSelect").value = "mnt-ground";
    $("protectionSelect").value = "prot-microgrid";
    $("monitoringSelect").value = "mon-microgrid";
  }
  if (currentScenario === "offgrid") {
    $("nightShare").value = 60;
    $("autonomy").value = 2;
    $("batterySelect").value = "bat-10-24";
    $("protectionSelect").value = "prot-premium";
    $("monitoringSelect").value = "mon-pro";
  }
  if (currentScenario === "grid") {
    $("nightShare").value = 20;
    $("autonomy").value = 0.5;
    $("batterySelect").value = "bat-2-4";
    $("protectionSelect").value = "prot-standard";
    $("monitoringSelect").value = "mon-basic";
  }
  bomOverrides = {};
}

function renderLoads() {
  $("loadList").innerHTML = loads.map((load, index) => `
    <div class="load-row" data-index="${index}">
      <input aria-label="Appliance or load name" value="${load.name}">
      <input aria-label="Power in watts" type="number" value="${load.watts}" min="1">
      <input aria-label="Quantity" type="number" value="${load.qty}" min="1">
      <input aria-label="Hours used per day" type="number" value="${load.hours}" min="0" max="24" step="0.5">
      <output aria-label="Daily energy for this load">${round(load.watts * load.qty * load.hours / 1000, 2)}</output>
      <button class="icon-btn" type="button" aria-label="Remove load">×</button>
    </div>
  `).join("");

  document.querySelectorAll(".load-row").forEach((row) => {
    row.querySelectorAll("input").forEach((input, fieldIndex) => {
      input.addEventListener("input", () => {
        const index = Number(row.dataset.index);
        const keys = ["name", "watts", "qty", "hours"];
        const key = keys[fieldIndex];
        loads[index][key] = key === "name" ? input.value : Number(input.value);
        calculateFromLoads();
      });
    });
    row.querySelector("button").addEventListener("click", () => {
      loads.splice(Number(row.dataset.index), 1);
      renderLoads();
      calculateFromLoads();
    });
  });
}

function calculateFromLoads() {
  syncLoadOutputs();
  const daily = loads.reduce((sum, load) => sum + dailyKwh(load), 0);
  const peak = loads.reduce((sum, load) => sum + (load.watts * load.qty / 1000), 0) * 0.72;
  $("dailyDemand").value = Math.min(800, Math.max(2, Math.round(daily)));
  $("peakLoad").value = Math.min(250, Math.max(0.5, round(peak, 1)));
  calculate();
}

function dailyKwh(load) {
  return (Number(load.watts) || 0) * (Number(load.qty) || 0) * (Number(load.hours) || 0) / 1000;
}

function syncLoadOutputs() {
  document.querySelectorAll(".load-row").forEach((row) => {
    const index = Number(row.dataset.index);
    const output = row.querySelector("output");
    if (output && loads[index]) {
      output.textContent = round(dailyKwh(loads[index]), 2);
    }
  });
}

function calculate() {
  const state = states.find((item) => item.name === $("stateSelect").value);
  const disco = discos[$("discoSelect").value];
  const profile = scenarioProfiles[currentScenario];
  const module = componentDb.modules.find((item) => item.id === $("moduleSelect").value);
  const battery = componentDb.batteries.find((item) => item.id === $("batterySelect").value);
  const inverter = componentDb.inverters.find((item) => item.id === $("inverterSelect").value);
  const mounting = componentDb.mounting.find((item) => item.id === $("mountingSelect").value);
  const protection = componentDb.protection.find((item) => item.id === $("protectionSelect").value);
  const monitoring = componentDb.monitoring.find((item) => item.id === $("monitoringSelect").value);
  const dailyDemand = Number($("dailyDemand").value);
  const peakLoad = Number($("peakLoad").value);
  const nightShare = Number($("nightShare").value) / 100;
  const autonomy = Number($("autonomy").value);
  const pr = Number($("performanceRatio").value);
  const dod = Number($("dod").value);
  const installMargin = Number($("installMargin").value);
  const contingency = Number($("contingency").value);
  const tariff = tariffs[$("tariffBand").value];
  const reliabilityPenalty = 1 + Math.max(0, 0.56 - disco.reliability) * 0.35;

  const pvKw = Math.max(1, (dailyDemand * profile.pvFactor * reliabilityPenalty) / (state.sun * pr));
  const batteryUsable = dailyDemand * nightShare * Math.max(0.15, autonomy) * profile.autonomyFactor;
  const batteryNominal = batteryUsable / dod;
  const inverterKw = peakLoad * (currentScenario === "microgrid" ? 1.35 : 1.2);
  const inverterKva = inverterKw / 0.8;
  const panelCount = Math.ceil((pvKw * 1000) / module.watts);
  const inverterCount = Math.max(1, Math.ceil(inverterKva / inverter.kva));
  const batteryRackCount = Math.max(1, Math.ceil(batteryNominal / battery.capacity));
  const mpptCount = Math.max(1, Math.ceil(panelCount / 14));
  const combinerCount = Math.max(1, Math.ceil(panelCount / 18));
  const mountingKitCount = panelCount;
  const solarGeneration = pvKw * state.sun * pr;
  const monthlyBill = dailyDemand * 30 * tariff;
  const monthlySavings = monthlyBill * profile.solarShare;
  const co2 = solarGeneration * 365 * 0.42 / 1000;

  $("dailyDemandLabel").textContent = `${dailyDemand} kWh`;
  $("peakLoadLabel").textContent = `${peakLoad.toFixed(1)} kW`;
  $("nightShareLabel").textContent = `${Math.round(nightShare * 100)}%`;
  $("autonomyLabel").textContent = `${autonomy.toFixed(1)} ${autonomy === 1 ? "day" : "days"}`;

  $("scenarioLabel").textContent = profile.label;
  $("headlineSize").textContent = `${round(pvKw)} kWp solar + ${Math.ceil(batteryNominal)} kWh battery`;
  $("headlineCopy").textContent = profile.copy;
  $("sunScore").textContent = state.sun.toFixed(1);
  $("pvSize").textContent = `${round(pvKw)} kWp`;
  $("panelCount").textContent = `${panelCount} panels at ${module.watts} W`;
  $("batterySize").textContent = `${batteryRackCount} x ${battery.capacity} kWh`;
  $("batteryUsable").textContent = `${Math.ceil(batteryRackCount * battery.capacity)} kWh nominal, ${Math.ceil(batteryUsable)} kWh usable`;
  $("inverterSize").textContent = `${inverterCount} x ${inverter.kva} kVA`;
  $("surgeText").textContent = `${round(inverterKw)} kW load, ${Math.ceil(inverterKva)} kVA recommended`;
  $("locationSummary").textContent = `${state.name} (${state.zone}), ${disco.name}.`;
  $("monthlyBill").textContent = formatNaira(monthlyBill);
  $("monthlySavings").textContent = formatNaira(monthlySavings);
  $("co2").textContent = `${round(co2)} tonnes`;
  renderSelectionImpact({ state, disco, tariff, monthlyBill, monthlySavings });
  renderComponentWarnings({
    inverter,
    inverterCount,
    inverterKva,
    installedInverterKva: inverterCount * inverter.kva,
    battery,
    batteryRackCount,
    batteryNominal,
    installedBatteryKwh: batteryRackCount * battery.capacity,
    module,
    panelCount,
    pvKw
  });

  renderBars({ dailyDemand, solarGeneration, batteryUsable, monthlySavings });
  const bomItems = buildBomItems({
    panelCount,
    pvKw,
    inverterKva,
    inverter,
    inverterCount,
    module,
    battery,
    mounting,
    protection,
    monitoring,
    batteryNominal,
    batteryRackCount,
    mpptCount,
    combinerCount,
    mountingKitCount,
    installMargin,
    contingency,
    profile
  });
  latestFinancialContext = { state, disco, pvKw, batteryNominal, solarGeneration, dailyDemand, monthlySavings, monthlyBill, co2 };
  renderBom(bomItems);
  updateBomTotals();
  renderInsights({ ...latestFinancialContext, paybackYears: Number($("payback").dataset.value || 0) });
}

function renderInsights(model) {
  const gridNote = model.disco.reliability >= 0.58
    ? "This utility profile supports a leaner backup design for customers with predictable daytime grid availability."
    : "This utility profile benefits from stronger battery autonomy and clear load prioritisation during outages.";
  const northNote = model.state.sun >= 5.7
    ? "High irradiation improves PV yield; budget more attention to module cleaning, dust, and roof heat management."
    : "Moderate irradiation means the design should avoid aggressive under-sizing, especially for rainy-season resilience.";
  const scaleNote = currentScenario === "microgrid"
    ? "For microgrids, add feeder mapping, anchor-load contracts, metering, protection studies, and a tariff model before procurement."
    : "For single-site systems, confirm roof area, shading, earthing, battery room ventilation, and changeover requirements before procurement.";
  const regulatorNote = stateRegulators[model.state.name]
    ? `${stateRegulators[model.state.name]} is flagged for state-level electricity regulation transition; confirm current permits with the state regulator and NERC before commercial deployment.`
    : "NERC remains the primary regulatory reference in this state; confirm any new state-market orders before commercial deployment.";
  const financeNote = model.paybackYears <= 6
    ? "The savings case is strong at the selected tariff; financing can focus on preserving cash flow from month one."
    : "The savings case may need a diesel-displacement value, grant support, or longer tenor financing to become compelling.";

  $("insights").innerHTML = [gridNote, northNote, scaleNote, regulatorNote, financeNote].map((text) => `
    <div class="insight"><span class="dot"></span><span>${text}</span></div>
  `).join("");
}

function renderSelectionImpact({ state, disco, tariff, monthlyBill, monthlySavings }) {
  const regulator = stateRegulators[state.name] || "NERC primary";
  const reliabilityLabel = disco.reliability >= 0.6 ? "stronger grid support"
    : disco.reliability >= 0.45 ? "moderate grid support"
      : "weak grid support";

  const cards = [
    {
      label: "Solar resource",
      value: `${state.sun.toFixed(1)} kWh/m2/day`,
      note: `${state.name} irradiation drives the PV size needed to meet daily demand.`
    },
    {
      label: "Utility profile",
      value: disco.short,
      note: `${reliabilityLabel}; lower reliability increases backup design caution.`
    },
    {
      label: "Tariff effect",
      value: `${formatNaira(tariff)}/kWh`,
      note: `${formatNaira(monthlyBill)} estimated bill before solar; ${formatNaira(monthlySavings)} estimated monthly savings.`
    },
    {
      label: "Regulatory note",
      value: regulator,
      note: stateRegulators[state.name] ? "State-level electricity market transition flagged." : "Confirm current NERC and state requirements before deployment."
    }
  ];

  $("selectionImpact").innerHTML = cards.map((card) => `
    <article class="impact-card">
      <span>${card.label}</span>
      <strong>${card.value}</strong>
      <small>${card.note}</small>
    </article>
  `).join("");
}

function renderComponentWarnings(model) {
  const warnings = [];
  const inverterRatio = model.installedInverterKva / Math.max(1, model.inverterKva);
  const batteryRatio = model.installedBatteryKwh / Math.max(1, model.batteryNominal);

  if (inverterRatio > 1.75) {
    warnings.push({
      title: "Selected inverter is much larger than the calculated requirement",
      body: `${model.installedInverterKva} kVA selected vs ${Math.ceil(model.inverterKva)} kVA recommended for the ${round(model.inverterKva * 0.8)} kW AC design load. This may raise cost and reduce operating efficiency unless future expansion is intentional.`
    });
  }

  if (model.inverterCount > 4) {
    warnings.push({
      title: "Selected inverter platform may be too small for this project scale",
      body: `${model.inverterCount} inverter units are required. Consider a larger inverter platform to simplify wiring, protection and commissioning.`
    });
  }

  if (batteryRatio > 1.7) {
    warnings.push({
      title: "Selected battery modules overshoot the storage target",
      body: `${round(model.installedBatteryKwh)} kWh installed vs ${Math.ceil(model.batteryNominal)} kWh required. Keep this only if longer autonomy or future load growth is planned.`
    });
  }

  if (model.batteryRackCount > 12 && model.battery.capacity < 10) {
    warnings.push({
      title: "Battery module choice creates a large parallel bank",
      body: `${model.batteryRackCount} modules are required. A higher-capacity cabinet or HV rack may be cleaner for this design.`
    });
  }

  if (model.panelCount > 80 && model.module.watts < 600) {
    warnings.push({
      title: "Module choice creates a high panel count",
      body: `${model.panelCount} panels are required. Higher-wattage modules may reduce roof area, racking and installation complexity.`
    });
  }

  $("componentWarnings").innerHTML = warnings.map((warning) => `
    <div class="component-warning">
      <div>
        <strong>${warning.title}</strong>
        <small>${warning.body}</small>
      </div>
    </div>
  `).join("");
}

function renderBars({ dailyDemand, solarGeneration, batteryUsable, monthlySavings }) {
  const max = Math.max(dailyDemand, solarGeneration, batteryUsable, monthlySavings / 10000);
  const rows = [
    ["Daily demand", dailyDemand, "kWh", ""],
    ["Solar generation", solarGeneration, "kWh/day", "gold"],
    ["Usable battery", batteryUsable, "kWh", "blue"],
    ["Savings score", monthlySavings / 10000, "x NGN10k", ""]
  ];
  $("barChart").innerHTML = rows.map(([label, value, unit, color]) => `
    <div class="bar-line">
      <strong>${label}</strong>
      <span class="track"><span class="fill ${color}" style="--w:${Math.max(4, (value / max) * 100)}%"></span></span>
      <span>${round(value)} ${unit}</span>
    </div>
  `).join("");
}

function buildBomItems(model) {
  const equipmentBase = (model.panelCount * model.module.unitCost)
    + (model.inverterCount * model.inverter.unitCost)
    + (model.batteryRackCount * model.battery.unitCost);
  const protectionCost = Math.max(model.protection.minCost, equipmentBase * model.protection.multiplier);
  const cableCost = Math.max(260000, equipmentBase * 0.045);
  const commissioningCost = Math.max(350000, equipmentBase * model.installMargin);
  const contingencyCost = equipmentBase * model.contingency * model.profile.capex;

  const engineeredItems = [
    { id: "pv-mod", code: "PV-001", category: "PV modules", desc: model.module.name, spec: `${model.module.type}; ${model.module.watts} W; target array ${round(model.pvKw)} kWp`, qty: model.panelCount, unit: "pcs", unitCost: model.module.unitCost },
    { id: "inv", code: "INV-001", category: "Inverter", desc: model.inverter.name, spec: `${model.inverter.phase}; required ${Math.ceil(model.inverterKva)} kVA before platform rounding`, qty: model.inverterCount, unit: "pcs", unitCost: model.inverter.unitCost },
    { id: "bat", code: "BAT-001", category: "Storage", desc: model.battery.name, spec: `${model.battery.type}; ${model.battery.capacity} kWh/module; target ${Math.ceil(model.batteryNominal)} kWh nominal`, qty: model.batteryRackCount, unit: "pcs", unitCost: model.battery.unitCost },
    { id: "mnt", code: "MNT-001", category: "Mounting", desc: model.mounting.name, spec: "Racking, clamps, hooks/anchors, rails and module fastening allowance", qty: model.mountingKitCount, unit: model.mounting.unit, unitCost: model.mounting.unitCost },
    { id: "cmb", code: "DC-001", category: "DC BOS", desc: "PV combiner and DC protection", spec: `${model.combinerCount} combiner set(s), isolators, fuses, SPD and string termination`, qty: model.combinerCount, unit: "set", unitCost: 285000 },
    { id: "mppt", code: "DC-002", category: "Engineering", desc: "String design and MPPT allowance", spec: `${model.mpptCount} string group(s); final voltage window to be validated from datasheets`, qty: model.mpptCount, unit: "lot", unitCost: 95000 },
    { id: "prot", code: "AC-001", category: "AC BOS", desc: model.protection.name, spec: "AC breakers, SPD, changeover/ATS where required, earthing, DB labels and test points", qty: 1, unit: "lot", unitCost: Math.round(protectionCost) },
    { id: "cable", code: "CAB-001", category: "Cabling", desc: "Cables, lugs and containment", spec: "PV cable, battery cable, AC cable, lugs, glands, trunking, conduit and cable tray", qty: 1, unit: "lot", unitCost: Math.round(cableCost) },
    { id: "mon", code: "MON-001", category: "Monitoring", desc: model.monitoring.name, spec: "Remote monitoring setup, CT/metering where applicable and commissioning configuration", qty: 1, unit: "set", unitCost: model.monitoring.unitCost },
    { id: "svc", code: "SVC-001", category: "Services", desc: "Installation, testing and commissioning", spec: "Site survey, installation labour, QA checks, documentation and client handover", qty: 1, unit: "service", unitCost: Math.round(commissioningCost) },
    { id: "cont", code: "CNT-001", category: "Allowance", desc: "Design contingency", spec: "Allowance for logistics, price movement, roof remediation and minor civil works", qty: 1, unit: "allowance", unitCost: Math.round(contingencyCost) }
  ];

  return [...engineeredItems, ...customBomItems];
}

function renderBom(items) {
  $("bomList").innerHTML = items.map((item) => {
    const override = bomOverrides[item.id] || {};
    const qty = override.qty ?? item.qty;
    const unitCost = override.unitCost ?? item.unitCost;
    const margin = override.margin ?? Number($("globalMargin").value);
    const category = override.category ?? item.category;
    const desc = override.desc ?? item.desc;
    const spec = override.spec ?? item.spec;
    const total = qty * unitCost * (1 + margin / 100);
    return `
      <div class="bom-row" data-id="${item.id}">
        <span class="bom-code">${item.code}</span>
        <input class="bom-category-input" aria-label="${item.code} category" value="${category}">
        <div class="bom-desc">
          <input class="bom-desc-input" aria-label="${item.code} description" value="${desc}">
          <input class="bom-spec-input" aria-label="${item.code} notes" value="${spec}">
        </div>
        <input class="bom-qty" aria-label="${desc} quantity" type="number" min="0" step="1" value="${qty}">
        <span class="bom-unit">${item.unit}</span>
        <input class="bom-cost" aria-label="${desc} unit cost" type="number" min="0" step="1000" value="${unitCost}">
        <input class="bom-margin" aria-label="${desc} margin" type="number" min="0" max="100" step="1" value="${margin}">
        <strong class="bom-line-total">${formatNaira(total)}</strong>
      </div>
    `;
  }).join("");

  document.querySelectorAll(".bom-row").forEach((row) => {
    row.querySelectorAll("input").forEach((input) => {
      input.addEventListener("input", () => {
        const id = row.dataset.id;
        bomOverrides[id] = {
          qty: Number(row.querySelector(".bom-qty").value),
          unitCost: Number(row.querySelector(".bom-cost").value),
          margin: Number(row.querySelector(".bom-margin").value),
          category: row.querySelector(".bom-category-input").value,
          desc: row.querySelector(".bom-desc-input").value,
          spec: row.querySelector(".bom-spec-input").value
        };
        updateBomTotals();
      });
    });
  });
}

function updateBomTotals() {
  let costSubtotal = 0;
  let clientSubtotal = 0;
  document.querySelectorAll(".bom-row").forEach((row) => {
    const qty = Number(row.querySelector(".bom-qty").value);
    const unitCost = Number(row.querySelector(".bom-cost").value);
    const margin = Number(row.querySelector(".bom-margin").value);
    const costTotal = qty * unitCost;
    const clientTotal = costTotal * (1 + margin / 100);
    costSubtotal += costTotal;
    clientSubtotal += clientTotal;
    row.querySelector(".bom-line-total").textContent = formatNaira(clientTotal);
  });

  const discount = Math.min(Number($("discountAmount").value) || 0, clientSubtotal);
  const taxable = Math.max(0, clientSubtotal - discount);
  const tax = taxable * ((Number($("vatRate").value) || 0) / 100);
  const projectTotal = taxable + tax;
  const lowBudget = projectTotal * 0.96;
  const highBudget = projectTotal * 1.08;
  const paybackYears = latestFinancialContext
    ? projectTotal / Math.max(1, latestFinancialContext.monthlySavings * 12)
    : 0;

  $("bomSubtotal").textContent = formatNaira(costSubtotal);
  $("bomProjectTotal").textContent = formatNaira(projectTotal);
  $("budgetRange").textContent = `${formatNaira(lowBudget)} - ${formatNaira(highBudget)}`;
  $("payback").textContent = `${round(paybackYears)} years`;
  $("payback").dataset.value = String(paybackYears);
}

init();
