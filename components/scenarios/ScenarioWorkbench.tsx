"use client";

import type { ReactNode } from "react";
export type ScenarioWorkbenchTab = {
  id: string;
  label: string;
};

export type ScenarioWorkbenchStatus = {
  label: string;
  value: string;
};

type ScenarioWorkbenchProps = {
  scenario: "grid-tie" | "hybrid" | "off-grid" | "microgrid" | "water-pumping" | "streetlighting";
  badge: string;
  mode: string;
  title: string;
  description: string;
  statusTitle: string;
  status: ScenarioWorkbenchStatus[];
  tabs: ScenarioWorkbenchTab[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  actions?: ReactNode;
  children: ReactNode;
};

export function ScenarioWorkbench({
  scenario,
  badge,
  mode,
  title,
  description,
  statusTitle,
  status,
  tabs,
  activeTab,
  onTabChange,
  actions,
  children
}: ScenarioWorkbenchProps) {
  return (
    <div className="grid gap-3">
      <section className="overflow-hidden border border-line bg-white shadow-sm">
        <div className="grid gap-3 border-b border-line bg-white p-3 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em]">
              <span className="text-[#1f6f4a]">{badge}</span>
              <span className="text-muted">|</span>
              <span className="text-muted">{mode}</span>
            </div>
            <div className="mt-1 flex min-w-0 flex-col gap-1 md:flex-row md:items-end md:gap-3">
              <h2 className="truncate text-lg font-semibold leading-tight text-ink">{title}</h2>
              <p className="truncate text-xs text-muted">{description}</p>
            </div>
          </div>
          <div className="grid gap-x-4 gap-y-2 border border-line bg-[#f8f9f8] p-2 sm:grid-cols-2">
            <div className="col-span-full text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{statusTitle}</div>
            {status.slice(0, 4).map((item) => (
              <StatusRow key={item.label} label={item.label} value={item.value} />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3 border-b border-line bg-[#f8f9f8] px-2 py-2 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-2 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={[
                  "h-8 shrink-0 border px-3 text-xs font-medium uppercase tracking-normal",
                  activeTab === tab.id ? "border-[#1f6f4a] bg-white text-[#1f6f4a]" : "border-line bg-white text-muted hover:text-ink"
                ].join(" ")}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {actions ? <div className="shrink-0 px-1">{actions}</div> : null}
        </div>
      </section>
      {children}
    </div>
  );
}

export function WorkbenchTabPanel({ active, children }: { active: boolean; children: ReactNode }) {
  if (!active) return null;
  return <div className="grid gap-3">{children}</div>;
}

function StatusRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line pb-2 last:border-0 last:pb-0">
      <span className="truncate text-[11px] text-muted">{label}</span>
      <strong className="truncate text-right text-[11px] font-semibold text-ink">{value}</strong>
    </div>
  );
}
