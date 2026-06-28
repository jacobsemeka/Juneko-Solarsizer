"use client";

import { useEffect, useState } from "react";
import { MicrogridStudioClient } from "@/components/microgrid/MicrogridStudioClient";

export default function MicrogridScenarioPage() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <section className="border border-line bg-white p-5 shadow-sm">
        <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-juneko-green">Microgrid Scenario</div>
        <h2 className="mt-2 text-[13px] font-medium uppercase tracking-[0.06em] text-ink">Loading microgrid workbench</h2>
      </section>
    );
  }

  return <MicrogridStudioClient />;
}
