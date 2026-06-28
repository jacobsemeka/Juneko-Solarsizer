import { runHybridProjectScenarioEngine } from "./scenarios/hybrid";
import type { ProjectModel } from "../types/projectTypes";

export function runHybridScenario(project: ProjectModel) {
  return runHybridProjectScenarioEngine({
    ...project,
    technical: { ...project.technical, autonomyDays: Math.max(project.technical.autonomyDays, 0.5) }
  });
}
