import type { Warning } from "@/lib/types";

const styles = {
  info: "border-slate-300 bg-white text-slate-700",
  warning: "border-amber-500 bg-white text-amber-900",
  critical: "border-red-600 bg-white text-red-900"
};

export function WarningBadge({ warning }: { warning: Warning }) {
  return (
    <div className={`border-l-2 border-y border-r px-3 py-2 text-sm ${styles[warning.severity]}`}>
      <span className="mr-2 text-[11px] font-semibold uppercase tracking-[0.08em]">{warning.severity}</span>
      {warning.message}
    </div>
  );
}
