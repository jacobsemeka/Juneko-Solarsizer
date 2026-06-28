"use client";

import { useState } from "react";
import { ScenarioWorkbench, WorkbenchTabPanel } from "@/components/scenarios/ScenarioWorkbench";
import { InfoPanel, InfoRow } from "@/components/scenarios/WorkbenchPrimitives";

const tabs = [
  { id: "inputs", label: "Inputs" },
  { id: "lighting", label: "Lighting" },
  { id: "sizing", label: "Sizing" },
  { id: "energy", label: "Energy" },
  { id: "bom", label: "BOM" },
  { id: "warnings", label: "Warnings" },
  { id: "report", label: "Report" }
];

const sizingRows = [
  { label: "Pole count", value: "120 poles" },
  { label: "LED power", value: "60 W per pole" },
  { label: "PV module", value: "180 Wp per pole" },
  { label: "Battery", value: "960 Wh per pole" }
];

export default function StreetlightingScenarioPage() {
  const [activeTab, setActiveTab] = useState("inputs");

  return (
    <ScenarioWorkbench
      scenario="streetlighting"
      badge="Streetlighting"
      mode="Solar lighting / autonomy / pole BOM"
      title="Solar streetlighting sizing workbench"
      description="Lighting load, dusk-to-dawn runtime, battery autonomy, pole spacing and bill of materials."
      statusTitle="Streetlighting case"
      status={[
        { label: "Pole count", value: "120" },
        { label: "LED load", value: "60 W" },
        { label: "Runtime", value: "12 h/night" },
        { label: "Autonomy", value: "2 nights" }
      ]}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      actions={<span className="rounded border border-[#b9dec8] bg-[#eef8f1] px-3 py-2 text-xs font-medium text-[#0d6b45]">Engine shell</span>}
    >
      <WorkbenchTabPanel active={activeTab === "inputs"}>
        <div className="grid gap-3 xl:grid-cols-3">
          <InfoPanel title="Project Location">
            <InfoRow label="Country" value="Nigeria" />
            <InfoRow label="State" value="FCT Abuja" />
            <InfoRow label="Application" value="Estate road lighting" />
            <InfoRow label="Peak sun hours" value="5.4 h/day" />
          </InfoPanel>
          <InfoPanel title="Lighting Layout">
            <InfoRow label="Pole count" value="120" />
            <InfoRow label="Pole spacing" value="30 m" />
            <InfoRow label="Mounting height" value="8 m" />
            <InfoRow label="Road length" value="3.6 km" />
          </InfoPanel>
          <InfoPanel title="Operating Intent">
            <InfoRow label="Runtime" value="12 h/night" />
            <InfoRow label="Dimming schedule" value="100% for 6 h, 50% for 6 h" />
            <InfoRow label="Autonomy target" value="2 nights" />
            <InfoRow label="Control" value="Photocell and timer" />
          </InfoPanel>
        </div>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "lighting"}>
        <div className="grid gap-3 xl:grid-cols-2">
          <InfoPanel title="Lighting Load">
            <InfoRow label="Rated LED load" value="7.2 kW connected" />
            <InfoRow label="Effective nightly energy" value="64.8 kWh/night" />
            <InfoRow label="Annual lighting energy" value="23,652 kWh/year" />
            <InfoRow label="Dimming reduction" value="25%" />
          </InfoPanel>
          <InfoPanel title="Lighting Quality Inputs">
            <InfoRow label="Road type" value="Estate access road" />
            <InfoRow label="Pole arrangement" value="Single side" />
            <InfoRow label="Luminaire class" value="LED roadway optic" />
            <InfoRow label="Uniformity check" value="Pending lighting design" />
          </InfoPanel>
        </div>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "sizing"}>
        <div className="grid gap-3 xl:grid-cols-2">
          <InfoPanel title="Recommended System">
            {sizingRows.map((row) => <InfoRow key={row.label} label={row.label} value={row.value} />)}
          </InfoPanel>
          <InfoPanel title="Design Alternatives">
            <InfoRow label="Economy" value="150 Wp PV / 720 Wh battery" />
            <InfoRow label="Recommended" value="180 Wp PV / 960 Wh battery" />
            <InfoRow label="High autonomy" value="220 Wp PV / 1,280 Wh battery" />
            <InfoRow label="Selection basis" value="2-night autonomy with dimming" />
          </InfoPanel>
        </div>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "energy"}>
        <div className="grid gap-3 xl:grid-cols-3">
          <InfoPanel title="Energy Summary">
            <InfoRow label="PV generation" value="37,843 kWh/year" />
            <InfoRow label="Lighting demand" value="23,652 kWh/year" />
            <InfoRow label="Energy margin" value="37.5%" />
          </InfoPanel>
          <InfoPanel title="Battery Profile">
            <InfoRow label="Daily depth of discharge" value="55%" />
            <InfoRow label="Reserve after 1 night" value="45%" />
            <InfoRow label="Reserve after 2 nights" value="10%" />
          </InfoPanel>
          <InfoPanel title="Reliability Basis">
            <InfoRow label="Night autonomy" value="2 nights" />
            <InfoRow label="Low-sun allowance" value="December factor applied" />
            <InfoRow label="Control losses" value="5%" />
          </InfoPanel>
        </div>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "bom"}>
        <InfoPanel title="Professional BOM Shell">
          <InfoRow label="Solar streetlight poles" value="120 galvanized poles" />
          <InfoRow label="LED luminaires" value="120 x 60 W" />
          <InfoRow label="PV modules" value="120 x 180 Wp" />
          <InfoRow label="Batteries" value="120 x 960 Wh LFP packs" />
          <InfoRow label="Controls" value="Photocell, timer, brackets, cabling and protection" />
        </InfoPanel>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "warnings"}>
        <InfoPanel title="Validation Checks">
          <InfoRow label="Battery autonomy" value="Pass for 2-night target" />
          <InfoRow label="Pole spacing" value="Requires photometric validation" />
          <InfoRow label="PV oversizing" value="Pass" />
          <InfoRow label="Battery temperature" value="Watch enclosure ventilation" />
        </InfoPanel>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "report"}>
        <InfoPanel title="Executive Summary">
          <InfoRow label="Recommended system" value="120 poles / 180 Wp PV / 960 Wh LFP per pole" />
          <InfoRow label="Nightly energy" value="64.8 kWh/night" />
          <InfoRow label="Primary constraint" value="Autonomy and dimming schedule" />
          <InfoRow label="Next step" value="Build full lighting and battery sizing engine" />
        </InfoPanel>
      </WorkbenchTabPanel>
    </ScenarioWorkbench>
  );
}
