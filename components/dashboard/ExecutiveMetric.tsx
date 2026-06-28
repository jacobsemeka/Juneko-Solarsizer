type ExecutiveMetricProps = {
  label: string;
  value: string;
  detail: string;
  status?: "good" | "watch" | "neutral";
};

const statusStyles = {
  good: "bg-[#1f6f4a]",
  watch: "bg-amber-500",
  neutral: "bg-slate-400"
};

export function ExecutiveMetric({ label, value, detail, status = "neutral" }: ExecutiveMetricProps) {
  return (
    <article className="border border-line bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">{label}</span>
        <span className={`h-1.5 w-1.5 ${statusStyles[status]}`} />
      </div>
      <div data-kpi="true" className="mt-2 text-[26px] font-medium leading-[1.2] tabular-nums text-ink">{value}</div>
      <div className="mt-1 text-[11px] leading-[1.6] text-muted">{detail}</div>
    </article>
  );
}
