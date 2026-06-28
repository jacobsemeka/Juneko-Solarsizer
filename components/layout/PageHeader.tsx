type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
  metricsTitle?: string;
  metrics?: Array<{ label: string; value: string; detail?: string }>;
};

export function PageHeader({ eyebrow, title, description, actions, metricsTitle = "Operating context", metrics = [] }: PageHeaderProps) {
  return (
    <section className="overflow-hidden border border-line bg-white shadow-sm">
      <div className="grid gap-5 border-b border-line bg-white p-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">{eyebrow}</div>
          <h1 className="mt-2 max-w-5xl text-[18px] font-medium leading-[1.2] tracking-normal text-ink">{title}</h1>
          <p className="mt-2 max-w-4xl text-[13px] leading-[1.6] text-muted">{description}</p>
          {actions ? <div className="mt-4 flex flex-wrap gap-2">{actions}</div> : null}
        </div>
        {metrics.length ? (
          <div className="grid content-start gap-3 border border-line bg-slate-50 p-3">
            <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">{metricsTitle}</div>
            <div className="grid gap-3 sm:grid-cols-2">
              {metrics.map((metric) => (
                <div key={metric.label} className="border border-line bg-white p-2">
                  <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">{metric.label}</div>
                  <div className="mt-1 font-mono text-[13px] font-medium tabular-nums text-ink">{metric.value}</div>
                  {metric.detail ? <div className="mt-1 text-[11px] leading-[1.6] text-muted">{metric.detail}</div> : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
