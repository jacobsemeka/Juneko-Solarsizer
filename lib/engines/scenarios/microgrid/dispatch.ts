import { estimateAnnualDispatch } from "@/lib/engines/dispatchEngine";
import type { DispatchResult, LoadSummary, ProjectModel, SizingResult } from "@/lib/types";

export function dispatchMicrogridSystem(project: ProjectModel, load: LoadSummary, sizing: SizingResult): DispatchResult {
  return estimateAnnualDispatch(project, sizing, load.hourlyProfile);
}
