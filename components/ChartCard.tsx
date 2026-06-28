export function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-line bg-white p-4 shadow-sm">
      <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink">{title}</h2>
      <div className="mt-3 h-72">{children}</div>
    </section>
  );
}
