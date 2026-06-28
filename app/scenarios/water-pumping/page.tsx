"use client";

import { useState } from "react";
import { ScenarioWorkbench, WorkbenchTabPanel } from "@/components/scenarios/ScenarioWorkbench";
import { InfoPanel, InfoRow } from "@/components/scenarios/WorkbenchPrimitives";

const tabs = [
  { id: "inputs", label: "Inputs" },
  { id: "hydraulics", label: "Hydraulics" },
  { id: "sizing", label: "Sizing" },
  { id: "energy", label: "Energy" },
  { id: "bom", label: "BOM" },
  { id: "warnings", label: "Warnings" },
  { id: "report", label: "Report" }
];

const hydraulicRows = [
  { label: "Daily water demand", value: "40 m3/day" },
  { label: "Static head", value: "42 m" },
  { label: "Friction allowance", value: "13 m" },
  { label: "Total dynamic head", value: "55 m" }
];

const sizingRows = [
  { label: "Recommended pump", value: "7.5 kW DC pump" },
  { label: "Recommended PV array", value: "12.8 kWp" },
  { label: "Tank autonomy", value: "2 days" },
  { label: "Daily delivery target", value: "40,000 L/day" }
];

export default function WaterPumpingScenarioPage() {
  const [activeTab, setActiveTab] = useState("inputs");

  return (
    <ScenarioWorkbench
      scenario="water-pumping"
      badge="Water Pumping"
      mode="PV pump / hydraulics / tank storage"
      title="Solar water pumping sizing workbench"
      description="Hydraulic head, daily water demand, pump duty, PV array and storage tank sizing."
      statusTitle="Water pumping case"
      status={[
        { label: "Water demand", value: "40 m3/day" },
        { label: "Dynamic head", value: "55 m" },
        { label: "Pump duty", value: "7.5 kW" },
        { label: "Storage target", value: "2 days" }
      ]}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      actions={<span className="rounded border border-[#b9dec8] bg-[#eef8f1] px-3 py-2 text-xs font-medium text-[#0d6b45]">Engine shell</span>}
    >
      <WorkbenchTabPanel active={activeTab === "inputs"}>
        <div className="grid gap-3 xl:grid-cols-3">
          <InfoPanel title="Site and Water Source">
            <InfoRow label="Country" value="Nigeria" />
            <InfoRow label="State" value="Kano" />
            <InfoRow label="Water source" value="Borehole" />
            <InfoRow label="Peak sun hours" value="5.8 h/day" />
          </InfoPanel>
          <InfoPanel title="Water Demand">
            <InfoRow label="Daily demand" value="40 m3/day" />
            <InfoRow label="Operating days" value="365 days/year" />
            <InfoRow label="Irrigation season" value="Dry season priority" />
            <InfoRow label="Critical demand" value="20 m3/day" />
          </InfoPanel>
          <InfoPanel title="Storage Intent">
            <InfoRow label="Tank storage" value="80 m3" />
            <InfoRow label="Autonomy" value="2 days" />
            <InfoRow label="Pump schedule" value="Daytime PV-led" />
            <InfoRow label="Backup" value="Optional generator" />
          </InfoPanel>
        </div>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "hydraulics"}>
        <div className="grid gap-3 xl:grid-cols-2">
          <InfoPanel title="Hydraulic Design Basis">
            {hydraulicRows.map((row) => <InfoRow key={row.label} label={row.label} value={row.value} />)}
          </InfoPanel>
          <InfoPanel title="Pump Duty">
            <InfoRow label="Flow rate" value="8 m3/hour" />
            <InfoRow label="Runtime" value="5 hours/day" />
            <InfoRow label="Hydraulic energy" value="5.99 kWh/day" />
            <InfoRow label="Pump efficiency" value="62%" />
          </InfoPanel>
        </div>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "sizing"}>
        <div className="grid gap-3 xl:grid-cols-2">
          <InfoPanel title="Recommended System">
            {sizingRows.map((row) => <InfoRow key={row.label} label={row.label} value={row.value} />)}
          </InfoPanel>
          <InfoPanel title="Alternative Designs">
            <InfoRow label="Conservative" value="10.5 kWp PV / 6.5 kW pump" />
            <InfoRow label="Recommended" value="12.8 kWp PV / 7.5 kW pump" />
            <InfoRow label="High delivery" value="16.2 kWp PV / 11 kW pump" />
            <InfoRow label="Selection basis" value="Water delivery at lowest unmet demand" />
          </InfoPanel>
        </div>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "energy"}>
        <div className="grid gap-3 xl:grid-cols-3">
          <InfoPanel title="Annual Energy">
            <InfoRow label="Pump energy" value="3,530 kWh/year" />
            <InfoRow label="PV generation" value="21,675 kWh/year" />
            <InfoRow label="Direct solar use" value="82%" />
          </InfoPanel>
          <InfoPanel title="Water Delivery">
            <InfoRow label="Annual water delivered" value="14,600 m3/year" />
            <InfoRow label="Unmet water" value="1.5%" />
            <InfoRow label="Overflow risk" value="Low" />
          </InfoPanel>
          <InfoPanel title="Operating Profile">
            <InfoRow label="Best pump window" value="10:00 to 15:00" />
            <InfoRow label="Seasonal constraint" value="Dry season demand" />
            <InfoRow label="Tank refill priority" value="Daytime" />
          </InfoPanel>
        </div>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "bom"}>
        <InfoPanel title="Professional BOM Shell">
          <InfoRow label="PV modules" value="12.8 kWp array" />
          <InfoRow label="Solar pump" value="7.5 kW borehole pump" />
          <InfoRow label="Controller" value="Pump MPPT controller" />
          <InfoRow label="Storage" value="80 m3 tank and fittings" />
          <InfoRow label="Balance of system" value="Cabling, protection, structure and level controls" />
        </InfoPanel>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "warnings"}>
        <InfoPanel title="Validation Checks">
          <InfoRow label="Dynamic head" value="Review borehole yield test before procurement" />
          <InfoRow label="Tank autonomy" value="Pass" />
          <InfoRow label="Pump oversizing" value="Watch high head variation" />
          <InfoRow label="Dry season demand" value="Requires field validation" />
        </InfoPanel>
      </WorkbenchTabPanel>

      <WorkbenchTabPanel active={activeTab === "report"}>
        <InfoPanel title="Executive Summary">
          <InfoRow label="Recommended system" value="12.8 kWp PV / 7.5 kW pump / 80 m3 tank" />
          <InfoRow label="Expected delivery" value="40 m3/day" />
          <InfoRow label="Primary constraint" value="Total dynamic head" />
          <InfoRow label="Next step" value="Build full hydraulic sizing engine" />
        </InfoPanel>
      </WorkbenchTabPanel>
    </ScenarioWorkbench>
  );
}
