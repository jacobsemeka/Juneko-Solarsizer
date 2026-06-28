"use client";

import { create } from "zustand";
import { sampleProject } from "@/lib/sampleProject";
import type { ProjectModel } from "@/lib/types";

type MicrogridState = {
  project: ProjectModel;
  lastCalculatedAt: string;
  setProject: (project: ProjectModel) => void;
  reset: () => void;
};

const initialCalculatedAt = "2026-06-25T00:00:00.000Z";

export const useMicrogridStore = create<MicrogridState>((set) => ({
  project: sampleProject,
  lastCalculatedAt: initialCalculatedAt,
  setProject: (project) => set({ project, lastCalculatedAt: new Date().toISOString() }),
  reset: () => set({ project: sampleProject, lastCalculatedAt: new Date().toISOString() })
}));
