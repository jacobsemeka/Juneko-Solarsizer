type MetricCardProps = {
  label: string;
  value: string;
  detail?: string;
  tone?: "default" | "green" | "gold" | "blue";
};

const tones = {
  default: "border-line bg-white",
  green: "border-line bg-white",
  gold: "border-line bg-white",
  blue: "border-line bg-white"
};

export function MetricCard({ label, value, detail, tone = "default" }: MetricCardProps) {
  const accent = tone === "green" ? "bg-juneko-green" : tone === "gold" ? "bg-juneko-gold" : tone === "blue" ? "bg-juneko-blue" : "bg-slate-400";
  return (
    <article className={`border p-3 shadow-sm ${tones[tone]}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">{label}</div>
        <span className={`h-1.5 w-1.5 ${accent}`} />
      </div>
      <div data-kpi="true" className="mt-2 text-[26px] font-medium leading-[1.2] tabular-nums text-ink">{value}</div>
      {detail ? <div className="mt-1 text-[11px] leading-[1.6] text-muted">{detail}</div> : null}
    </article>
  );
}
