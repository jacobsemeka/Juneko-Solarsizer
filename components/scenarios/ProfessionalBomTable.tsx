"use client";

import { useEffect, useMemo, useState } from "react";
import { balanceOfSystem, batteries, generators, inverters, pvModules, type SolarComponent } from "@/lib/components/componentDatabase";
import type { BomLineItem, BomResult } from "@/lib/engines/bomEngine";

const formatNumber = (value: number) => Math.round(value).toLocaleString("en-NG");
const money = (value: number) => `NGN ${formatNumber(value)}`;

type LineOverride = {
  componentId?: string;
  item?: string;
  description?: string;
  unit?: string;
  unitCost?: number;
  quantity?: number;
  warrantyYears?: number;
};

type BomCheck = {
  status: "pass" | "watch" | "critical";
  message: string;
};

type AppliedBomLine = BomLineItem & { warrantyYears?: number };

const defaultMarginPercent = 10;
const defaultContingencyPercent = 4;

export function ProfessionalBomTable({ bom, title = "Professional Bill of Materials", resetKey = 0 }: { bom: BomResult; title?: string; resetKey?: number }) {
  const [lineOverrides, setLineOverrides] = useState<Record<string, LineOverride>>({});
  const [marginEnabled, setMarginEnabled] = useState(true);
  const [contingencyEnabled, setContingencyEnabled] = useState(true);
  const [marginPercent, setMarginPercent] = useState(defaultMarginPercent);
  const [contingencyPercent, setContingencyPercent] = useState(defaultContingencyPercent);

  useEffect(() => {
    setLineOverrides({});
  }, [bom.lines.map((line) => `${line.id}:${line.componentId}:${line.quantity}:${line.unitCost}`).join("|")]);

  useEffect(() => {
    setLineOverrides({});
    setMarginEnabled(true);
    setContingencyEnabled(true);
    setMarginPercent(defaultMarginPercent);
    setContingencyPercent(defaultContingencyPercent);
  }, [resetKey]);

  const lines = useMemo(() => bom.lines.map((line) => applyOverride(line, lineOverrides[line.id])), [bom.lines, lineOverrides]);
  const equipmentSubtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitCost, 0);
  const marginAmount = marginEnabled ? equipmentSubtotal * (marginPercent / 100) : 0;
  const contingencyAmount = contingencyEnabled ? equipmentSubtotal * (contingencyPercent / 100) : 0;
  const grandTotal = equipmentSubtotal + marginAmount + contingencyAmount;
  const bomChecks = useMemo(() => createDynamicBomChecks(lines), [lines]);
  const groupedLines = useMemo(() => groupLines(lines), [lines]);
  const readiness = bomReadiness(bomChecks);
  const selectedProductCount = lines.filter((line) => Boolean(line.componentId)).length;

  function resetBomWorkspace() {
    setLineOverrides({});
    setMarginEnabled(true);
    setContingencyEnabled(true);
    setMarginPercent(defaultMarginPercent);
    setContingencyPercent(defaultContingencyPercent);
  }

  function exportBomCsv() {
    const header = ["Section", "Product", "Specification", "Warranty", "Quantity", "Unit", "Unit Cost", "Total", "Basis"];
    const rows = lines.map((line) => [
      line.section,
      line.item,
      line.installedCapacity ?? line.description,
      line.warrantyYears ? `${line.warrantyYears} yrs` : "Review",
      String(line.quantity),
      line.unit,
      String(line.unitCost),
      String(line.quantity * line.unitCost),
      line.basis
    ]);
    const csv = [header, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function copyQuoteSummary() {
    const text = [
      title,
      `Equipment subtotal: ${money(equipmentSubtotal)}`,
      `Margin: ${marginEnabled ? money(marginAmount) : "Off"}`,
      `Contingency: ${contingencyEnabled ? money(contingencyAmount) : "Off"}`,
      `BOM total: ${money(grandTotal)}`,
      "",
      ...lines.map((line) => `${line.section} - ${line.item}: ${line.quantity} ${line.unit} @ ${money(line.unitCost)} = ${money(line.quantity * line.unitCost)}`)
    ].join("\n");

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    }
  }

  function updateLineNumber(id: string, field: "quantity" | "unitCost", value: string) {
    const parsed = Number(value);
    const nextValue = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    setLineOverrides((current) => ({
      ...current,
      [id]: {
        ...current[id],
        [field]: nextValue
      }
    }));
  }

  function updateLineProduct(line: BomLineItem, componentId: string) {
    const component = productOptionsForLine(line).find((item) => item.id === componentId);
    if (!component) return;
    setLineOverrides((current) => ({
      ...current,
      [line.id]: {
        ...current[line.id],
        componentId: component.id,
        item: `${component.manufacturer} ${component.model}`,
        description: component.description,
        unit: component.unit,
        unitCost: component.unitCost,
        warrantyYears: component.warrantyYears
      }
    }));
  }

  return (
    <section className="grid gap-5 rounded-md border border-line bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">Professional BOM</div>
          <h2 className="mt-1 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">{title}</h2>
          <p className="mt-2 max-w-4xl text-[13px] leading-[1.6] text-muted dark:text-slate-400">
            Quantities come from the sizing engine. Product selections, unit costs, margins and contingencies can be adjusted before procurement review.
          </p>
        </div>
        <div className="grid min-w-[360px] gap-3 rounded-md border border-line bg-[#f8faf8] p-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Procurement status</span>
            <StatusPill status={readiness.status} label={readiness.label} />
          </div>
          <SummaryRow label="Selected products" value={`${selectedProductCount}/${lines.length}`} />
          <SummaryRow label="Equipment subtotal" value={money(equipmentSubtotal)} />
          <SummaryRow label={marginEnabled ? `Margin (${marginPercent}%)` : "Margin"} value={marginEnabled ? money(marginAmount) : "Off"} />
          <SummaryRow label={contingencyEnabled ? `Contingency (${contingencyPercent}%)` : "Contingency"} value={contingencyEnabled ? money(contingencyAmount) : "Off"} />
          <SummaryRow label="BOM total" value={money(grandTotal)} strong />
        </div>
      </div>

      <div className="grid gap-4 rounded-md border border-line bg-[#f8faf8] p-3 dark:border-slate-800 dark:bg-slate-900 xl:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="mb-3 text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">Commercial adjustments</div>
          <div className="grid gap-3 md:grid-cols-2">
            <PricingControl
              label="Margin"
              enabled={marginEnabled}
              value={marginPercent}
              onEnabledChange={setMarginEnabled}
              onValueChange={setMarginPercent}
            />
            <PricingControl
              label="Contingency"
              enabled={contingencyEnabled}
              value={contingencyPercent}
              onEnabledChange={setContingencyEnabled}
              onValueChange={setContingencyPercent}
            />
          </div>
        </div>
        <div className="grid gap-3 rounded-md border border-line bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
          <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">BOM actions</div>
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={exportBomCsv} className="rounded-md border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink shadow-sm hover:border-[#0d6b45] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
              Export BOM
            </button>
            <button type="button" onClick={copyQuoteSummary} className="rounded-md border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink shadow-sm hover:border-[#0d6b45] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
              Copy Quote
            </button>
            <button type="button" onClick={() => { window.location.href = "/settings"; }} className="rounded-md border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink shadow-sm hover:border-[#0d6b45] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
              Product Library
            </button>
            <button type="button" onClick={resetBomWorkspace} className="rounded-md border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink shadow-sm hover:border-[#0d6b45] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
              Reset Selection
            </button>
          </div>
          <p className="text-[12px] leading-[1.6] text-muted dark:text-slate-400">
            Product choices are drawn from the component database and can be refined before procurement or report export.
          </p>
        </div>
      </div>

      <div className="overflow-auto">
        <table className="w-full min-w-[1480px] text-left text-[13px]">
          <thead className="border-y border-line bg-[#f7f9f7] uppercase text-muted dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <tr>
              {["Product", "Specification", "Status", "Warranty", "Qty", "Unit", "Unit Cost", "Total", "Basis"].map((heading) => (
                <th key={heading} className="px-3 py-2 font-medium">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groupedLines.map((group) => (
              <BomGroup
                key={group.section}
                group={group}
                onProductChange={updateLineProduct}
                onNumberChange={updateLineNumber}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-md border border-line bg-[#f8faf8] p-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">BOM validation</div>
            <div className="mt-1 text-[13px] text-muted dark:text-slate-400">Component capacities, product selections and cost completeness checks.</div>
          </div>
          <StatusPill status={readiness.status} label={readiness.label} />
        </div>
        <div className="grid gap-2">
          {bomChecks.map((check) => (
            <BomCheckRow key={check.message} check={check} />
          ))}
          {!bomChecks.length && (
            <BomCheckRow check={{ status: "pass", message: "No component sizing blockers detected." }} />
          )}
        </div>
      </div>
    </section>
  );
}

function BomGroup({
  group,
  onProductChange,
  onNumberChange
}: {
  group: { section: BomLineItem["section"]; lines: AppliedBomLine[]; subtotal: number };
  onProductChange: (line: BomLineItem, componentId: string) => void;
  onNumberChange: (id: string, field: "quantity" | "unitCost", value: string) => void;
}) {
  return (
    <>
      <tr className="border-y border-line bg-[#eef5ef] dark:border-slate-800 dark:bg-slate-900/80">
        <td colSpan={9} className="px-3 py-2">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">{sectionLabel(group.section)}</span>
            <span className="font-mono text-[12px] font-medium tabular-nums text-ink dark:text-slate-100">{money(group.subtotal)}</span>
          </div>
        </td>
      </tr>
      {group.lines.map((line) => (
        <BomRow
          key={line.id}
          line={line}
          options={productOptionsForLine(line)}
          onProductChange={(componentId) => onProductChange(line, componentId)}
          onNumberChange={onNumberChange}
        />
      ))}
    </>
  );
}

function BomRow({
  line,
  options,
  onProductChange,
  onNumberChange
}: {
  line: BomLineItem & { warrantyYears?: number };
  options: SolarComponent[];
  onProductChange: (componentId: string) => void;
  onNumberChange: (id: string, field: "quantity" | "unitCost", value: string) => void;
}) {
  const component = findComponent(line.componentId);
  const productMeta = component ? `${component.manufacturer} / ${componentCategoryLabel(component.category)}` : line.section;
  const status = procurementStatus(line);

  return (
    <tr className="border-b border-line last:border-0 dark:border-slate-800">
      <td className="px-3 py-3">
        {options.length ? (
          <div className="grid gap-1">
            <select
              data-testid={`bom-product-${line.id}`}
              value={line.componentId ?? ""}
              onChange={(event) => onProductChange(event.target.value)}
              className="h-9 w-full min-w-[280px] rounded-md border border-line bg-white px-2 text-[13px] font-medium text-ink outline-none focus:border-[#0d6b45] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {options.map((option) => (
                <option key={option.id} value={option.id}>{option.manufacturer} {option.model}</option>
              ))}
            </select>
            <span className="text-[11px] leading-[1.4] text-muted dark:text-slate-500">{productMeta}</span>
          </div>
        ) : (
          <div className="grid gap-1">
            <span className="font-medium text-ink dark:text-white">{line.item}</span>
            <span className="text-[11px] leading-[1.4] text-muted dark:text-slate-500">{productMeta}</span>
          </div>
        )}
      </td>
      <td className="px-3 py-3 text-muted dark:text-slate-400">{line.installedCapacity ?? line.description}</td>
      <td className="px-3 py-3"><StatusPill status={status.status} label={status.label} /></td>
      <td className="px-3 py-3 font-mono tabular-nums">{line.warrantyYears ? `${line.warrantyYears} yrs` : "Review"}</td>
      <td className="px-3 py-3">
        <input
          type="number"
          min={0}
          step={1}
          value={line.quantity}
          onChange={(event) => onNumberChange(line.id, "quantity", event.target.value)}
          className="h-9 w-24 rounded-md border border-line bg-white px-2 font-mono text-[13px] outline-none focus:border-[#0d6b45] dark:border-slate-700 dark:bg-slate-900"
        />
      </td>
      <td className="px-3 py-3 text-muted dark:text-slate-400">{line.unit}</td>
      <td className="px-3 py-3">
        <input
          type="number"
          min={0}
          step={1000}
          value={line.unitCost}
          onChange={(event) => onNumberChange(line.id, "unitCost", event.target.value)}
          className="h-9 w-32 rounded-md border border-line bg-white px-2 font-mono text-[13px] outline-none focus:border-[#0d6b45] dark:border-slate-700 dark:bg-slate-900"
        />
      </td>
      <td className="px-3 py-3 text-right font-mono font-medium tabular-nums">{money(line.quantity * line.unitCost)}</td>
      <td className="px-3 py-3 text-muted dark:text-slate-400">{line.basis}</td>
    </tr>
  );
}

function PricingControl({
  label,
  enabled,
  value,
  onEnabledChange,
  onValueChange
}: {
  label: string;
  enabled: boolean;
  value: number;
  onEnabledChange: (enabled: boolean) => void;
  onValueChange: (value: number) => void;
}) {
  return (
    <div className="grid gap-3 rounded-md border border-line bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[12px] font-medium uppercase tracking-[0.06em] text-muted">{label}</span>
        <label className="flex items-center gap-2 text-[12px] font-medium text-ink dark:text-slate-100">
          <input data-testid={`bom-${label.toLowerCase()}-toggle`} type="checkbox" checked={enabled} onChange={(event) => onEnabledChange(event.target.checked)} className="h-4 w-4 accent-[#0d6b45]" />
          {enabled ? "Active" : "Inactive"}
        </label>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          step={1}
          disabled={!enabled}
          value={value}
          onChange={(event) => onValueChange(Number(event.target.value))}
          className="h-9 w-24 rounded-md border border-line bg-white px-2 font-mono text-[13px] outline-none focus:border-[#0d6b45] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-muted dark:border-slate-700 dark:bg-slate-900"
        />
        <span className="text-[12px] text-muted">%</span>
      </div>
    </div>
  );
}

function SummaryRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line pb-2 last:border-0 last:pb-0 dark:border-slate-800">
      <span className="text-[12px] text-muted dark:text-slate-400">{label}</span>
      <span className={`font-mono text-[13px] tabular-nums text-ink dark:text-white ${strong ? "font-semibold" : "font-medium"}`}>{value}</span>
    </div>
  );
}

function StatusPill({ status, label }: { status: BomCheck["status"]; label: string }) {
  const className =
    status === "critical"
      ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
      : status === "watch"
        ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
        : "border-emerald-200 bg-emerald-50 text-[#0d6b45] dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300";

  return (
    <span className={`inline-flex w-fit items-center rounded-md border px-2 py-1 text-[11px] font-medium ${className}`}>
      {label}
    </span>
  );
}

function BomCheckRow({ check }: { check: BomCheck }) {
  return (
    <div className="grid gap-3 rounded-md border border-line bg-white px-3 py-2 text-[13px] leading-[1.6] dark:border-slate-800 dark:bg-slate-950 md:grid-cols-[120px_1fr]">
      <StatusPill status={check.status} label={check.status === "critical" ? "Critical" : check.status === "watch" ? "Review" : "Pass"} />
      <span className="text-ink dark:text-slate-100">{check.message}</span>
    </div>
  );
}

function groupLines(lines: AppliedBomLine[]) {
  const order: BomLineItem["section"][] = [
    "PV Generator & Mechanical",
    "DC Electrical & Roof DC Safety",
    "AC Electrical, Power Conversion & Grid Interface",
    "Monitoring & Controls",
    "Engineering, Planning & Project Services",
    "Commissioning, Testing & Compliance",
    "Operations & Maintenance",
    "BESS Module",
    "Generator Module",
    "Distribution Network",
    "EV Charging Module"
  ];
  return order
    .map((section) => {
      const sectionLines = lines.filter((line) => line.section === section);
      return {
        section,
        lines: sectionLines,
        subtotal: sectionLines.reduce((sum, line) => sum + line.quantity * line.unitCost, 0)
      };
    })
    .filter((group) => group.lines.length > 0);
}

function sectionLabel(section: BomLineItem["section"]) {
  if (section === "BESS Module") return "BESS Module / Battery Energy Storage";
  if (section === "AC Electrical, Power Conversion & Grid Interface") return "AC Electrical / Power Conversion / Grid Interface";
  return section;
}

function procurementStatus(line: AppliedBomLine): { status: BomCheck["status"]; label: string } {
  if (!line.componentId && productOptionsForLine(line).length) return { status: "critical", label: "Select product" };
  if (line.unitCost <= 0) return { status: "critical", label: "Missing cost" };
  if (!line.warrantyYears) return { status: "watch", label: "Review" };
  return { status: "pass", label: "Selected" };
}

function bomReadiness(checks: BomCheck[]): { status: BomCheck["status"]; label: string } {
  if (checks.some((check) => check.status === "critical")) return { status: "critical", label: "Blocked" };
  if (checks.some((check) => check.status === "watch")) return { status: "watch", label: "Review" };
  return { status: "pass", label: "Ready" };
}

function componentCategoryLabel(category: SolarComponent["category"]) {
  const labels: Record<SolarComponent["category"], string> = {
    "pv-module": "PV module",
    battery: "Battery",
    inverter: "Inverter",
    generator: "Generator",
    mounting: "Mounting",
    bos: "Electrical BOS",
    distribution: "Distribution"
  };
  return labels[category];
}

function escapeCsv(value: string) {
  const escaped = value.replace(/"/g, '""');
  return /[",\n]/.test(escaped) ? `"${escaped}"` : escaped;
}

function applyOverride(line: BomLineItem, override?: LineOverride): BomLineItem & { warrantyYears?: number } {
  const componentId = override?.componentId ?? line.componentId;
  const component = findComponent(componentId);
  const quantity = override?.quantity ?? line.quantity;
  return {
    ...line,
    componentId,
    item: override?.item ?? line.item,
    description: override?.description ?? line.description,
    installedCapacity: installedCapacityForLine(line.id, component, quantity) ?? line.installedCapacity,
    unit: override?.unit ?? line.unit,
    quantity,
    unitCost: override?.unitCost ?? line.unitCost,
    warrantyYears: override?.warrantyYears ?? warrantyForComponent(componentId)
  };
}

function productOptionsForLine(line: BomLineItem) {
  if (line.id === "pv-modules") return pvModules;
  if (line.id === "battery-racks") return batteries;
  if (line.id === "inverters") return inverters;
  if (line.id === "battery-pcs") return inverters.filter((item) => item.model.toLowerCase().includes("hybrid") || item.specs.inverterKw);
  if (line.id === "generator") return generators;
  if (line.id === "pv-mounting") return balanceOfSystem.filter((item) => item.category === "mounting");
  if (line.id === "distribution-network" || line.id === "distribution-transformers") return balanceOfSystem.filter((item) => item.category === "distribution");
  if (line.id === "dc-combiners") return byId(["bos-combiner-50kw", "bos-combiner-100kw", "bos-combiner-150kw"]);
  if (line.id === "dc-cabling") return byId(["bos-dc-cable-kit", "bos-dc-cable-premium"]);
  if (line.id === "ac-protection") return byId(["bos-ac-protection", "bos-ac-panel-premium", "bos-ac-panel-abb"]);
  if (line.id === "earthing-lightning") return byId(["bos-earthing-lps", "bos-earthing-premium"]);
  if (line.id === "monitoring-metering") return byId(["bos-monitoring-metering", "bos-monitoring-sma"]);
  return [];
}

function warrantyForComponent(componentId?: string) {
  return findComponent(componentId)?.warrantyYears;
}

function byId(ids: string[]) {
  return ids.map((id) => balanceOfSystem.find((item) => item.id === id)).filter((item): item is SolarComponent => Boolean(item));
}

function findComponent(componentId?: string) {
  if (!componentId) return undefined;
  return [...pvModules, ...batteries, ...inverters, ...generators, ...balanceOfSystem].find((item) => item.id === componentId);
}

function installedCapacityForLine(lineId: string, component: SolarComponent | undefined, quantity: number) {
  if (!component) return undefined;
  if (lineId === "pv-modules" && component.specs.watts) return `${roundCapacity((quantity * component.specs.watts) / 1000)} kWp`;
  if (lineId === "battery-racks" && component.specs.capacityKwh) return `${roundCapacity(quantity * component.specs.capacityKwh)} kWh nominal`;
  if (lineId === "inverters" && component.specs.inverterKw) return `${roundCapacity(quantity * component.specs.inverterKw)} kW AC`;
  if (lineId === "generator" && component.specs.generatorKva) return `${roundCapacity(quantity * component.specs.generatorKva)} kVA`;
  return undefined;
}

function createDynamicBomChecks(lines: Array<BomLineItem & { warrantyYears?: number }>): BomCheck[] {
  const checks = [
    capacityCheck(lines, "pv-modules", "PV array", "kWp"),
    capacityCheck(lines, "battery-racks", "Battery bank", "kWh"),
    capacityCheck(lines, "inverters", "Inverter", "kW"),
    capacityCheck(lines, "generator", "Generator", "kVA")
  ].filter((check): check is BomCheck => Boolean(check));

  if (lines.some((line) => productOptionsForLine(line).length && !line.componentId)) {
    checks.push({ status: "critical", message: "One or more BOM lines need a selected product before procurement review." });
  }

  if (lines.some((line) => line.unitCost <= 0)) {
    checks.push({ status: "critical", message: "One or more BOM lines have no unit cost. Update the cost library before export." });
  }

  return checks;
}

function capacityCheck(lines: Array<BomLineItem & { warrantyYears?: number }>, lineId: string, label: string, unit: string): BomCheck | undefined {
  const line = lines.find((item) => item.id === lineId);
  if (!line) return undefined;
  const required = requiredFromBasis(line.basis);
  const installed = capacityValue(line.installedCapacity);
  if (!required || !installed) return undefined;

  const selected = `${roundCapacity(installed)} ${unit}`;
  const target = `${roundCapacity(required)} ${unit}`;
  if (installed < required * 0.98) {
    return { status: "critical", message: `Selected ${label.toLowerCase()}: ${selected}. Required ${label.toLowerCase()}: ${target}. Status: undersized.` };
  }
  if (installed > required * 1.35) {
    return { status: "watch", message: `Selected ${label.toLowerCase()}: ${selected}. Required ${label.toLowerCase()}: ${target}. Status: oversized; confirm design intent.` };
  }
  return { status: "pass", message: `Selected ${label.toLowerCase()}: ${selected}. Required ${label.toLowerCase()}: ${target}. Status: acceptable.` };
}

function requiredFromBasis(value: string) {
  const match = value.match(/([\d,.]+)\s*(kWp|kW|kWh|kVA)/i);
  if (!match) return undefined;
  return Number(match[1].replace(/,/g, ""));
}

function capacityValue(value?: string) {
  if (!value) return undefined;
  const match = value.match(/([\d,.]+)/);
  if (!match) return undefined;
  return Number(match[1].replace(/,/g, ""));
}

function roundCapacity(value: number) {
  return Math.round(value * 100) / 100;
}
