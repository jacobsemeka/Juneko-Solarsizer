type WorkbenchShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  rail?: React.ReactNode;
};

export function WorkbenchShell({ eyebrow, title, description, children, rail }: WorkbenchShellProps) {
  return (
    <section className="grid gap-5 rounded-xl border border-line bg-white p-5 shadow-panel">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-juneko-green">{eyebrow}</div>
          <h2 className="mt-1 text-[13px] font-medium uppercase tracking-[0.06em] text-ink">{title}</h2>
          <p className="mt-2 max-w-4xl text-[13px] leading-[1.6] text-muted">{description}</p>
        </div>
        {rail ? <div className="min-w-[280px]">{rail}</div> : null}
      </div>
      {children}
    </section>
  );
}
