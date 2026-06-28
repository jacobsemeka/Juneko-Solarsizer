"use client";

import { useMemo } from "react";
import { reportProjects, type ReportProjectId } from "@/lib/reportProjects";

export type ReportType = "Engineering Report" | "Technical Report" | "Executive Summary";

const reportTypes: ReportType[] = ["Engineering Report", "Technical Report", "Executive Summary"];

export function ReportWorkspaceHeader({
  projectId,
  onProjectChange,
  reportType,
  onReportTypeChange
}: {
  projectId: ReportProjectId;
  onProjectChange: (projectId: ReportProjectId) => void;
  reportType: ReportType;
  onReportTypeChange: (reportType: ReportType) => void;
}) {
  const selectedProject = useMemo(() => reportProjects.find((project) => project.id === projectId) ?? reportProjects[0], [projectId]);

  return (
    <section className="rounded-md border border-line bg-white p-5 shadow-sm">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_520px]">
        <div>
          <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45]">Reports Workspace</div>
          <h1 className="mt-2 text-[18px] font-medium leading-[1.2] text-ink">
            {selectedProject.name} {reportType.toLowerCase()}
          </h1>
          <p className="mt-2 max-w-3xl text-[13px] leading-[1.6] text-muted">
            {selectedProject.location}. {reportType} prepared for {selectedProject.scenario.toLowerCase()} sizing review.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <ReportSelect label="Project" value={projectId} onChange={(value) => onProjectChange(value as ReportProjectId)}>
            {reportProjects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </ReportSelect>
          <ReportSelect label="Report Type" value={reportType} onChange={(value) => onReportTypeChange(value as ReportType)}>
            {reportTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </ReportSelect>
        </div>
      </div>
    </section>
  );
}

function ReportSelect({
  label,
  value,
  onChange,
  children
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="rounded-md border border-line bg-[#f8faf8] p-3">
      <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-md border border-line bg-white px-3 py-2 font-mono text-[13px] font-medium text-ink outline-none transition focus:border-[#0d6b45]"
      >
        {children}
      </select>
    </label>
  );
}
