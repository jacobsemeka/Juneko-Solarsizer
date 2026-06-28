export function Header() {
  return (
    <header className="mb-6 flex flex-col gap-4 rounded-lg border border-line bg-white p-4 shadow-panel md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-xs font-extrabold uppercase text-juneko-green">Juneko Solarsizer</p>
        <h1 className="mt-1 text-2xl font-extrabold leading-tight md:text-4xl">Solar hybrid microgrid sizing for Nigeria.</h1>
      </div>
      <div className="flex gap-2">
        <button className="rounded-lg bg-juneko-green px-4 py-2 text-sm font-bold text-white">Daily Pass</button>
        <button className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-bold text-ink">Export Report</button>
      </div>
    </header>
  );
}
