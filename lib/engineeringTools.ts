export type ToolField = {
  id: string;
  label: string;
  unit: string;
  defaultValue: number;
};

export type EngineeringTool = {
  id: string;
  title: string;
  navLabel: string;
  description: string;
  fields: ToolField[];
  assumptions: string;
  calculate: (values: Record<string, number>) => Array<{ label: string; value: string }>;
};

const copperCableSizes = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];

export const engineeringTools: EngineeringTool[] = [
  {
    id: "cable-sizing",
    title: "Cable Sizing Calculator",
    navLabel: "Cable Sizing",
    description: "Estimate copper cable size from current, distance and allowable voltage drop.",
    assumptions: "Single-phase equivalent estimate using copper resistivity at 20 C. Confirm final cable size against local code, installation method and derating.",
    fields: [
      { id: "current", label: "Load current", unit: "A", defaultValue: 40 },
      { id: "distance", label: "One-way cable distance", unit: "m", defaultValue: 30 },
      { id: "voltage", label: "System voltage", unit: "V", defaultValue: 230 },
      { id: "maxDrop", label: "Maximum voltage drop", unit: "%", defaultValue: 3 }
    ],
    calculate: (values) => {
      const requiredArea = (2 * 0.0175 * values.current * values.distance * 100) / (values.maxDrop * values.voltage);
      const selectedSize = copperCableSizes.find((size) => size >= requiredArea) ?? copperCableSizes[copperCableSizes.length - 1];
      const dropPercent = (2 * 0.0175 * values.current * values.distance * 100) / (selectedSize * values.voltage);
      return [
        { label: "Recommended copper size", value: `${formatToolNumber(selectedSize)} mm2` },
        { label: "Calculated voltage drop", value: `${formatToolNumber(dropPercent)}%` },
        { label: "Minimum calculated area", value: `${formatToolNumber(requiredArea)} mm2` }
      ];
    }
  },
  {
    id: "voltage-drop",
    title: "Voltage Drop Calculator",
    navLabel: "Voltage Drop",
    description: "Calculate voltage drop for a selected copper cable size.",
    assumptions: "Single-phase equivalent estimate using copper resistivity at 20 C.",
    fields: [
      { id: "current", label: "Current", unit: "A", defaultValue: 40 },
      { id: "distance", label: "One-way cable distance", unit: "m", defaultValue: 30 },
      { id: "cableSize", label: "Cable size", unit: "mm2", defaultValue: 16 },
      { id: "voltage", label: "System voltage", unit: "V", defaultValue: 230 }
    ],
    calculate: (values) => {
      const voltageDrop = (2 * 0.0175 * values.current * values.distance) / values.cableSize;
      return [
        { label: "Voltage drop", value: `${formatToolNumber(voltageDrop)} V` },
        { label: "Voltage drop percentage", value: `${formatToolNumber((voltageDrop / values.voltage) * 100)}%` }
      ];
    }
  },
  {
    id: "battery-runtime",
    title: "Battery Runtime Calculator",
    navLabel: "Battery Runtime",
    description: "Estimate usable runtime from stored energy and load.",
    assumptions: "Runtime estimate excludes inverter losses unless you reduce usable DoD or battery capacity accordingly.",
    fields: [
      { id: "batteryKwh", label: "Battery capacity", unit: "kWh", defaultValue: 200 },
      { id: "dod", label: "Usable depth of discharge", unit: "%", defaultValue: 80 },
      { id: "loadKw", label: "Average load", unit: "kW", defaultValue: 25 }
    ],
    calculate: (values) => {
      const usableEnergy = values.batteryKwh * (values.dod / 100);
      const runtime = usableEnergy / values.loadKw;
      return [
        { label: "Usable energy", value: `${formatToolNumber(usableEnergy)} kWh` },
        { label: "Estimated runtime", value: `${formatToolNumber(runtime)} hours` }
      ];
    }
  },
  {
    id: "generator-sizing",
    title: "Generator Sizing Tool",
    navLabel: "Generator Sizing",
    description: "Estimate generator kVA from peak load, surge factor and power factor.",
    assumptions: "Adds surge allowance to peak kW and converts to kVA using power factor.",
    fields: [
      { id: "peakKw", label: "Peak load", unit: "kW", defaultValue: 80 },
      { id: "surgeFactor", label: "Surge factor", unit: "x", defaultValue: 1.25 },
      { id: "powerFactor", label: "Power factor", unit: "pf", defaultValue: 0.8 }
    ],
    calculate: (values) => {
      const runningKva = values.peakKw / values.powerFactor;
      const recommendedKva = (values.peakKw * values.surgeFactor) / values.powerFactor;
      return [
        { label: "Running kVA", value: `${formatToolNumber(runningKva)} kVA` },
        { label: "Recommended generator", value: `${formatToolNumber(recommendedKva)} kVA` }
      ];
    }
  },
  {
    id: "lcoe",
    title: "LCOE Calculator",
    navLabel: "LCOE",
    description: "Estimate levelized cost of energy for a first-pass project screen.",
    assumptions: "Simple undiscounted LCOE. Detailed finance model should include degradation, discount rate, replacements and tax assumptions.",
    fields: [
      { id: "capex", label: "CAPEX", unit: "NGN", defaultValue: 150000000 },
      { id: "annualOpex", label: "Annual OPEX", unit: "NGN/year", defaultValue: 5000000 },
      { id: "annualEnergy", label: "Annual energy", unit: "kWh/year", defaultValue: 180000 },
      { id: "lifetime", label: "Project lifetime", unit: "years", defaultValue: 20 }
    ],
    calculate: (values) => {
      const lcoe = (values.capex + values.annualOpex * values.lifetime) / (values.annualEnergy * values.lifetime);
      return [{ label: "Estimated LCOE", value: `NGN ${formatToolNumber(lcoe)}/kWh` }];
    }
  },
  {
    id: "roi",
    title: "ROI Calculator",
    navLabel: "ROI",
    description: "Estimate simple payback and first-year return from annual savings.",
    assumptions: "Simple static ROI. Does not include financing, escalation, degradation or tax.",
    fields: [
      { id: "capex", label: "CAPEX", unit: "NGN", defaultValue: 150000000 },
      { id: "annualSavings", label: "Annual savings", unit: "NGN/year", defaultValue: 42000000 }
    ],
    calculate: (values) => {
      const payback = values.capex / values.annualSavings;
      const roi = (values.annualSavings / values.capex) * 100;
      return [
        { label: "Simple payback", value: `${formatToolNumber(payback)} years` },
        { label: "First-year ROI", value: `${formatToolNumber(roi)}%` }
      ];
    }
  }
];

export function getEngineeringTool(toolId: string) {
  return engineeringTools.find((tool) => tool.id === toolId);
}

export function getDefaultToolValues(tool: EngineeringTool) {
  return Object.fromEntries(tool.fields.map((field) => [field.id, field.defaultValue]));
}

export function formatToolNumber(value: number) {
  if (!Number.isFinite(value)) {
    return "0";
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: value >= 100 ? 0 : 2
  }).format(value);
}
