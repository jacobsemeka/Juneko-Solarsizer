"use client";

import { useMemo, useState } from "react";
import { WarningBadge } from "@/components/WarningBadge";
import { batteries, generators, inverters, pvModules } from "@/lib/components/componentDatabase";
import { createMicrogridBom, defaultBomSelections, type BomLineItem, type BomSelections } from "@/lib/engines/bomEngine";
import type { ProjectModel, SizingResult } from "@/lib/types";

const formatNumber = (value: number) => Math.round(value).toLocaleString("en-NG");
const money = (value: number) => `NGN ${formatNumber(value)}`;

export function ProfessionalBom({ project, sizing }: { project: ProjectModel; sizing: SizingResult }) {
  const [selections, setSelections] = useState<BomSelections>(defaultBomSelections);
  const [marginPercent, setMarginPercent] = useState(12);
  const [contingencyPercent, setContingencyPercent] = useState(5);
  const baseBom = useMemo(
    () => createMicrogridBom(project, sizing, selections, marginPercent / 100, contingencyPercent / 100),
    [project, sizing, selections, marginPercent, contingencyPercent]
  );
  const [overrides, setOverrides] = useState<Record<string, { quantity?: number; unitCost?: number }>>({});
  const lines = baseBom.lines.map((line) => ({
    ...line,
    quantity: overrides[line.id]?.quantity ?? line.quantity,
    unitCost: overrides[line.id]?.unitCost ?? line.unitCost
  }));
  const equipmentSubtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitCost, 0);
  const marginAmount = equipmentSubtotal * (marginPercent / 100);
  const contingencyAmount = equipmentSubtotal * (contingencyPercent / 100);
  const grandTotal = equipmentSubtotal + marginAmount + contingencyAmount;

  function updateSelection(key: keyof BomSelections, value: string) {
    setSelections((current) => ({ ...current, [key]: value }));
    setOverrides({});
  }

  function updateLine(id: string, field: "quantity" | "unitCost", value: string) {
    const parsed = Number(value);
    setOverrides((current) => ({
      ...current,
      [id]: {
        ...current[id],
        [field]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0
      }
    }));
  }

  return (
    <section className="rounded-xl border border-line bg-white p-5 shadow-panel">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="text-xs font-black uppercase text-juneko-green">Professional BOM</div>
          <h2 className="mt-1 text-2xl font-black text-ink">Component selection and project costing</h2>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-muted">
            Select real equipment classes, review installed capacity against the calculated requirement, adjust quantities or unit prices, and apply EPC margin and contingency.
          </p>
        </div>
        <div className="grid min-w-[280px] gap-2 rounded-lg bg-slate-50 p-4 text-sm">
          <InfoRow label="Equipment subtotal" value={money(equipmentSubtotal)} />
          <InfoRow label={`Margin (${marginPercent}%)`} value={money(marginAmount)} />
          <InfoRow label={`Contingency (${contingencyPercent}%)`} value={money(contingencyAmount)} />
          <InfoRow label="BOM total" value={money(grandTotal)} strong />
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-4">
        <Selector label="PV module" value={selections.pvModuleId} onChange={(value) => updateSelection("pvModuleId", value)} options={pvModules} />
        <Selector label="Battery" value={selections.batteryId} onChange={(value) => updateSelection("batteryId", value)} options={batteries} />
        <Selector label="Inverter / PCS" value={selections.inverterId} onChange={(value) => updateSelection("inverterId", value)} options={inverters} />
        <Selector label="Generator" value={selections.generatorId} onChange={(value) => updateSelection("generatorId", value)} options={generators} />
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-xs font-black uppercase text-muted">User margin</span>
          <input type="number" min={0} max={50} step={1} value={marginPercent} onChange={(event) => setMarginPercent(Number(event.target.value))} className="h-11 rounded-lg border border-line bg-white px-3 text-sm font-semibold outline-none focus:border-juneko-green focus:ring-2 focus:ring-juneko-green/15" />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-black uppercase text-muted">Contingency</span>
          <input type="number" min={0} max={30} step={1} value={contingencyPercent} onChange={(event) => setContingencyPercent(Number(event.target.value))} className="h-11 rounded-lg border border-line bg-white px-3 text-sm font-semibold outline-none focus:border-juneko-green focus:ring-2 focus:ring-juneko-green/15" />
        </label>
      </div>

      <div className="mt-5 overflow-auto">
        <table className="w-full min-w-[1180px] text-left text-sm">
          <thead className="border-y border-line bg-slate-50 text-xs uppercase text-muted">
            <tr>
              {["Section", "Item", "Basis", "Installed", "Qty", "Unit", "Unit cost", "Line total"].map((head) => (
                <th key={head} className="px-3 py-3 font-extrabold">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <BomRow key={line.id} line={line} onChange={updateLine} />
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-5 grid gap-2">
        {baseBom.warnings.length ? baseBom.warnings.map((warning) => <WarningBadge key={warning.message} warning={warning} />) : (
          <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-900">
            Selected equipment capacities are aligned with the calculated sizing.
          </div>
        )}
      </div>
    </section>
  );
}

function Selector({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ id: string; manufacturer: string; model: string; unitCost: number; specs: Record<string, string | number | undefined> }>;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-xs font-black uppercase text-muted">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="h-11 rounded-lg border border-line bg-white px-3 text-sm font-semibold outline-none focus:border-juneko-green focus:ring-2 focus:ring-juneko-green/15">
        {options.map((option) => (
          <option key={option.id} value={option.id}>{option.manufacturer} {option.model}</option>
        ))}
      </select>
    </label>
  );
}

function BomRow({ line, onChange }: { line: BomLineItem; onChange: (id: string, field: "quantity" | "unitCost", value: string) => void }) {
  return (
    <tr className="border-b border-line last:border-0">
      <td className="px-3 py-3 text-xs font-black uppercase text-juneko-green">{line.section}</td>
      <td className="px-3 py-3">
        <div className="font-extrabold text-ink">{line.item}</div>
        <div className="mt-1 text-xs leading-5 text-muted">{line.description}</div>
      </td>
      <td className="px-3 py-3 text-xs leading-5 text-muted">{line.basis}</td>
      <td className="px-3 py-3 font-bold">{line.installedCapacity ?? "Allowance"}</td>
      <td className="px-3 py-3">
        <input type="number" min={0} step={1} value={line.quantity} onChange={(event) => onChange(line.id, "quantity", event.target.value)} className="h-9 w-24 rounded-md border border-line px-2 font-semibold outline-none focus:border-juneko-green" />
      </td>
      <td className="px-3 py-3">{line.unit}</td>
      <td className="px-3 py-3">
        <input type="number" min={0} step={1000} value={line.unitCost} onChange={(event) => onChange(line.id, "unitCost", event.target.value)} className="h-9 w-32 rounded-md border border-line px-2 font-semibold outline-none focus:border-juneko-green" />
      </td>
      <td className="px-3 py-3 font-black">{money(line.quantity * line.unitCost)}</td>
    </tr>
  );
}

function InfoRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-muted">{label}</span>
      <strong className={`max-w-[58%] text-right text-sm ${strong ? "text-lg text-ink" : ""}`}>{value}</strong>
    </div>
  );
}

