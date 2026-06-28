type DiagnosticStatus = "pass" | "watch" | "critical";

type SizingDiagnostic = {
  label: string;
  status: DiagnosticStatus;
  result: string;
  detail: string;
};

const statusStyles: Record<DiagnosticStatus, string> = {
  pass: "border-[#1f6f4a] text-[#1f6f4a]",
  watch: "border-amber-500 text-amber-800",
  critical: "border-red-600 text-red-800"
};

export function RecommendationPanel({ diagnostics }: { diagnostics: SizingDiagnostic[] }) {
  const blockers = diagnostics.filter((item) => item.status === "critical").length;
  const watch = diagnostics.filter((item) => item.status === "watch").length;
  const summary = blockers ? `${blockers} blocker${blockers === 1 ? "" : "s"}` : watch ? `${watch} review item${watch === 1 ? "" : "s"}` : "Ready for scenario review";

  return (
    <section className="border border-line bg-white p-3 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Sizing Diagnostics</h2>
          <p className="mt-1 text-xs text-muted">Checks that decide whether the shared base case and scenario outputs are coherent enough to inspect in detail.</p>
        </div>
        <span className="border border-line bg-slate-50 px-2 py-1 text-xs font-semibold uppercase text-muted">{summary}</span>
      </div>
      <div className="mt-3 overflow-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-y border-line bg-slate-50 text-xs uppercase text-muted">
            <tr>
              {["Check", "Status", "Result", "Interpretation"].map((head) => (
                <th key={head} className="px-3 py-2 font-semibold">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {diagnostics.map((item) => (
              <tr key={item.label} className="border-b border-line last:border-0">
                <td className="px-3 py-2 font-semibold text-ink">{item.label}</td>
                <td className="px-3 py-2">
                  <span className={`border-l-2 px-2 py-1 text-xs font-semibold uppercase ${statusStyles[item.status]}`}>{item.status}</span>
                </td>
                <td className="px-3 py-2">{item.result}</td>
                <td className="px-3 py-2 text-muted">{item.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
