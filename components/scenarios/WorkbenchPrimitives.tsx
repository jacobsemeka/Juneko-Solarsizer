import type { ReactNode } from "react";

export function InputPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border border-line bg-slate-50 p-3">
      <h3 className="text-xs font-semibold uppercase text-ink">{title}</h3>
      <div className="mt-3 grid gap-3">{children}</div>
    </section>
  );
}

export function InfoPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border border-line bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <div className="mt-3 grid gap-3">{children}</div>
    </section>
  );
}

export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-muted">{label}</span>
      <strong className="max-w-[58%] text-right text-sm font-semibold">{value}</strong>
    </div>
  );
}

export function NumberInput({ label, unit, value, step = "1", disabled = false, onChange }: { label: string; unit?: string; value: number; step?: string; disabled?: boolean; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-1.5">
      <span className="flex items-center justify-between gap-2 text-xs font-black uppercase text-muted">
        <span>{label}</span>
        {unit ? <span className="font-medium normal-case text-muted/70">{unit}</span> : null}
      </span>
      <input type="number" step={step} disabled={disabled} value={Number.isFinite(value) ? value : ""} onChange={(event) => onChange(event.target.value)} className="h-9 border border-line bg-white px-2 text-sm outline-none focus:border-juneko-green disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-muted" />
    </label>
  );
}

export function SelectInput({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-xs font-black uppercase text-muted">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="h-9 border border-line bg-white px-2 text-sm outline-none focus:border-juneko-green">{children}</select>
    </label>
  );
}

export function ToggleInput({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 border border-line bg-white px-3 py-2">
      <span className="text-xs font-black uppercase text-muted">{label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 accent-juneko-green" />
    </label>
  );
}
