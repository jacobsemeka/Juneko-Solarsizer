import { simulateRepresentativeDay } from "../engines/dispatchEngine";
import type { HourlyPoint, ProjectModel, SizingResult } from "../types/projectTypes";

export function simulateRepresentativeYear(project: ProjectModel, sizing: SizingResult, hourlyLoad: HourlyPoint[]) {
  return simulateRepresentativeDay(project, sizing, hourlyLoad);
}
