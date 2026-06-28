"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { engineeringTools } from "@/lib/engineeringTools";

const primaryNav = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects" },
  { label: "Reports", href: "/reports" },
  { label: "Settings", href: "/settings" }
];

const scenarioNav = [
  { label: "Grid-tie PV", href: "/scenarios/grid-tie" },
  { label: "Hybrid", href: "/scenarios/hybrid" },
  { label: "Off-grid", href: "/scenarios/off-grid" },
  { label: "Microgrid", href: "/scenarios/microgrid" },
  { label: "Water Pumping", href: "/scenarios/water-pumping" },
  { label: "Streetlighting", href: "/scenarios/streetlighting" }
];

const toolNav = engineeringTools.map((tool) => ({
  label: tool.navLabel,
  href: `/tools/${tool.id}`
}));

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#eef2ef] text-ink lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen border-r border-[#222a26] bg-[#0d1411] text-white lg:flex lg:flex-col">
        <div className="border-b border-white/10 p-4">
          <Logo />
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <NavGroup title="Workspace" items={primaryNav} />
          <NavGroup title="Scenario Engines" items={scenarioNav} />
          <CollapsibleNavGroup title="Engineering Tools" items={toolNav} />
        </div>
        <div className="border-t border-white/10 p-3">
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <StatusCell label="Build" value="Alpha" />
            <StatusCell label="Region" value="NGA" />
          </div>
        </div>
      </aside>
      <main className="min-w-0">
        <TopBar />
        <div className="mx-auto grid max-w-[1760px] gap-4 p-4 md:p-5">{children}</div>
      </main>
    </div>
  );
}

function NavGroup({ title, items, showMeta = false }: { title: string; items: Array<{ label: string; href: string; meta?: string }>; showMeta?: boolean }) {
  const pathname = usePathname();
  return (
    <nav className="mb-6 grid gap-1">
      <div className="px-3 pb-2 text-[10px] font-medium uppercase tracking-[0.08em] text-[#78837d]">{title}</div>
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`block rounded-md border-l-2 px-3 py-2.5 transition ${
              active ? "border-[#5fbf89] bg-white/[0.075] text-white shadow-sm" : "border-transparent text-[#a9b4ae] hover:bg-white/[0.045] hover:text-white"
            }`}
          >
            <span className="block truncate text-[13px] font-medium leading-[1.2]">{item.label}</span>
            {showMeta ? <span className="mt-0.5 block truncate text-[11px] leading-[1.6] text-[#74817a]">{item.meta}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}

function CollapsibleNavGroup({ title, items }: { title: string; items: Array<{ label: string; href: string }> }) {
  const pathname = usePathname();
  const activeInGroup = items.some((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  const [manualOpen, setManualOpen] = useState(false);
  const open = manualOpen || activeInGroup;

  return (
    <nav className="mb-6 grid gap-1">
      <button
        type="button"
        onClick={() => setManualOpen((current) => !current)}
        className="flex w-full items-center justify-between rounded-md px-3 pb-2 pt-1 text-left text-[10px] font-medium uppercase tracking-[0.08em] text-[#78837d] transition hover:bg-white/[0.035] hover:text-[#a9b4ae]"
        aria-expanded={open}
      >
        <span>{title}</span>
        <span className="text-[12px] leading-none">{open ? "-" : "+"}</span>
      </button>
      {open ? (
        <div className="grid gap-1">
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-md border-l-2 px-3 py-2.5 transition ${
                  active ? "border-[#5fbf89] bg-white/[0.075] text-white shadow-sm" : "border-transparent text-[#a9b4ae] hover:bg-white/[0.045] hover:text-white"
                }`}
              >
                <span className="block truncate text-[13px] font-medium leading-[1.2]">{item.label}</span>
              </Link>
            );
          })}
        </div>
      ) : null}
    </nav>
  );
}

function TopBar() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <header className="sticky top-0 z-20 border-b border-line/80 bg-white/95 px-4 py-3 shadow-sm shadow-slate-900/[0.03] backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 md:px-5">
      <div className="mx-auto flex max-w-[1880px] flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="text-[13px] font-medium leading-[1.2] text-ink dark:text-white">Project workspace</div>
          <div className="hidden h-4 w-px bg-line md:block" />
          <div className="truncate text-[11px] leading-[1.6] text-muted dark:text-slate-400">Projects, templates, engineering tools</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input placeholder="Search projects" className="h-9 w-72 rounded-md border border-line bg-[#f8faf8] px-3 text-[13px] outline-none transition focus:border-[#0d6b45] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" />
          <details className="relative">
            <summary className="rounded-md border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink shadow-sm transition hover:border-[#0d6b45] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">Quick Actions</summary>
            <div className="absolute right-0 z-30 mt-2 w-56 rounded-md border border-line bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              {[
                ["New Grid-Tie Project", "/scenarios/grid-tie"],
                ["New Hybrid Project", "/scenarios/hybrid"],
                ["New Off-Grid Project", "/scenarios/off-grid"],
                ["New Microgrid Project", "/scenarios/microgrid"],
                ["New Water Pumping Project", "/scenarios/water-pumping"],
                ["New Streetlighting Project", "/scenarios/streetlighting"]
              ].map(([label, href]) => (
                <Link key={label} href={href} className="block rounded px-3 py-2 text-[13px] text-ink hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800">{label}</Link>
              ))}
            </div>
          </details>
          <button className="rounded-md border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">Notifications</button>
          <button onClick={() => setDarkMode((current) => !current)} className="rounded-md border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            {darkMode ? "Light" : "Dark"}
          </button>
          <button className="rounded-md border border-line bg-[#f8faf8] px-3 py-2 text-[13px] font-medium text-ink shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">Emeka</button>
        </div>
      </div>
    </header>
  );
}

function StatusCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-white/10 bg-white/[0.035] px-2 py-1.5">
      <div className="uppercase tracking-[0.1em] text-[#666e75]">{label}</div>
      <div className="mt-0.5 font-medium text-[#c3c9ce]">{value}</div>
    </div>
  );
}
