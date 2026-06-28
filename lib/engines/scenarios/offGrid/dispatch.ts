import { estimateAnnualDispatch } from "@/lib/engines/dispatchEngine";
import type { DispatchResult, LoadSummary, ProjectModel, SizingResult } from "@/lib/types";

export function dispatchOffGridSystem(project: ProjectModel, load: LoadSummary, sizing: SizingResult): DispatchResult {
  return estimateAnnualDispatch({
    ...project,
    microgrid: {
      ...project.microgrid!,
      gridMode: "isolated",
      gridImportLimitKw: 0,
      gridExportLimitKw: 0,
      exportAllowed: false
    }
  }, sizing, load.hourlyProfile);
}
