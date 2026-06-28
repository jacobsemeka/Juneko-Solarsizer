import Link from "next/link";
import { Logo } from "./Logo";

const nav = [
  ["Dashboard", "/dashboard"],
  ["Projects", "/projects"],
  ["Grid-tie", "/scenarios/grid-tie"],
  ["Hybrid", "/scenarios/hybrid"],
  ["Off-grid", "/scenarios/off-grid"],
  ["Microgrid", "/scenarios/microgrid"],
  ["Water Pumping", "/scenarios/water-pumping"],
  ["Streetlighting", "/scenarios/streetlighting"],
  ["Reports", "/reports"],
  ["Settings", "/settings"]
];

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen bg-[#101c17] p-5 text-white lg:flex lg:flex-col">
      <Logo />
      <nav className="mt-8 grid gap-2">
        {nav.map(([label, href]) => (
          <Link key={href} href={href} className="rounded-lg px-3 py-2 text-sm font-semibold text-white/72 transition hover:bg-white/10 hover:text-white">
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto rounded-lg bg-white/7 p-4 text-sm text-white/72">
        <div className="font-bold text-white">MVP scope</div>
        <p className="mt-2 leading-6">Sample data, auditable engines, no external APIs. Payment, exports and persistence are payment-ready placeholders.</p>
      </div>
    </aside>
  );
}
