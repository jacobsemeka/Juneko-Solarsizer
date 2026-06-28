"use client";

import Link from "next/link";
import { useState } from "react";
import { getDefaultToolValues, getEngineeringTool } from "@/lib/engineeringTools";

export function EngineeringToolPage({ toolId }: { toolId: string }) {
  const tool = getEngineeringTool(toolId);

  if (!tool) {
    return (
      <div className="rounded-md border border-line/90 bg-white p-6 shadow-panel dark:border-slate-800 dark:bg-slate-950">
        <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted dark:text-slate-500">Engineering Tools</div>
        <h1 className="mt-2 text-[18px] font-medium leading-[1.2] text-ink dark:text-white">Tool not found</h1>
        <p className="mt-2 text-[13px] leading-[1.6] text-muted dark:text-slate-400">Select an available engineering tool from the sidebar.</p>
      </div>
    );
  }

  return <ToolWorkspace toolId={tool.id} />;
}

function ToolWorkspace({ toolId }: { toolId: string }) {
  const tool = getEngineeringTool(toolId);
  const [values, setValues] = useState(() => {
    const initialTool = getEngineeringTool(toolId);
    return initialTool ? getDefaultToolValues(initialTool) : {};
  });

  if (!tool) {
    return null;
  }

  const activeTool = tool;
  const results = activeTool.calculate(values);

  function updateValue(fieldId: string, value: string) {
    setValues((current) => ({
      ...current,
      [fieldId]: Number(value)
    }));
  }

  function resetValues() {
    setValues(getDefaultToolValues(activeTool));
  }

  return (
    <div className="grid gap-5 text-ink dark:text-slate-100">
      <section className="rounded-md border border-line/90 bg-white p-6 shadow-panel dark:border-slate-800 dark:bg-slate-950">
        <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">Engineering Tool</div>
        <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-[18px] font-medium leading-[1.2] text-ink dark:text-white">{activeTool.title}</h1>
            <p className="mt-2 max-w-3xl text-[13px] leading-[1.6] text-muted dark:text-slate-400">{activeTool.description}</p>
          </div>
          <Link href="/dashboard" className="w-fit rounded-md border border-line bg-white px-4 py-2 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            Back to Dashboard
          </Link>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-md border border-line/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink dark:text-white">Inputs</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {activeTool.fields.map((field) => (
              <label key={field.id} className="grid gap-1.5">
                <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted dark:text-slate-500">{field.label}</span>
                <div className="grid grid-cols-[1fr_auto] rounded-md border border-line dark:border-slate-700">
                  <input
                    type="number"
                    value={Number.isFinite(values[field.id]) ? values[field.id] : ""}
                    onChange={(event) => updateValue(field.id, event.target.value)}
                    className="min-w-0 rounded-l-md bg-white px-3 py-2.5 font-mono text-[13px] tabular-nums text-ink outline-none dark:bg-slate-900 dark:text-slate-100"
                  />
                  <span className="rounded-r-md border-l border-line bg-slate-50 px-3 py-2.5 text-[13px] text-muted dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">{field.unit}</span>
                </div>
              </label>
            ))}
          </div>
          <button onClick={resetValues} className="mt-5 rounded-md border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
            Reset sample values
          </button>
        </div>

        <div className="rounded-md border border-line/90 bg-[#f7f9f7] p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink dark:text-white">Results</h2>
          <div className="mt-4 grid gap-4">
            {results.map((result) => (
              <div key={result.label} className="border-b border-line pb-4 last:border-0 last:pb-0 dark:border-slate-800">
                <div className="text-[11px] font-medium text-muted dark:text-slate-400">{result.label}</div>
                <div data-kpi="true" className="mt-1 text-[26px] font-medium leading-[1.2] tabular-nums text-ink dark:text-white">{result.value}</div>
              </div>
            ))}
          </div>
          <p className="mt-5 border-t border-line pt-4 text-[11px] leading-[1.6] text-muted dark:border-slate-800 dark:text-slate-400">{activeTool.assumptions}</p>
        </div>
      </section>

    </div>
  );
}
