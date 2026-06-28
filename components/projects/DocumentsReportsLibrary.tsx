"use client";

import { useState } from "react";

type DocumentAction = "View" | "Attach" | "Export";

type ProjectDocument = {
  title: string;
  category: string;
  status: string;
  updated: string;
  action: DocumentAction;
};

const documents: ProjectDocument[] = [
  { title: "Engineering Report", category: "Reports", status: "Draft", updated: "Today", action: "View" },
  { title: "Bill of Materials", category: "Reports", status: "Draft", updated: "Today", action: "View" },
  { title: "Assumptions Register", category: "Reports", status: "Draft", updated: "Yesterday", action: "View" },
  { title: "Customer Bills", category: "Client Documents", status: "Attached", updated: "2 days ago", action: "Attach" },
  { title: "Load Profile Spreadsheet", category: "Load Studies", status: "Attached", updated: "2 days ago", action: "View" },
  { title: "Site Photos", category: "Site Photos", status: "Pending", updated: "Not uploaded", action: "Attach" },
  { title: "PVsyst Report", category: "Attachments", status: "Pending", updated: "Not uploaded", action: "Attach" },
  { title: "Excel Export", category: "Exports", status: "Ready", updated: "Today", action: "Export" }
];

export function DocumentsReportsLibrary() {
  const [activeDocument, setActiveDocument] = useState<ProjectDocument | null>(null);

  return (
    <>
      <div className="overflow-auto rounded-md border border-line/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <table className="w-full min-w-[860px] text-left text-[13px]">
          <thead className="border-y border-line bg-[#f7f9f7] uppercase text-muted dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <tr>{["Document", "Category", "Status", "Last Updated", "Action"].map((head) => <th key={head} className="px-3 py-2 font-medium">{head}</th>)}</tr>
          </thead>
          <tbody>
            {documents.map((document) => (
              <tr key={document.title} className="border-b border-line last:border-0 dark:border-slate-800">
                <td className="px-3 py-3 font-medium text-ink dark:text-white">{document.title}</td>
                <td className="px-3 py-3 text-muted dark:text-slate-400">{document.category}</td>
                <td className="px-3 py-3"><DocumentStatus status={document.status} /></td>
                <td className="px-3 py-3 text-muted dark:text-slate-400">{document.updated}</td>
                <td className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => setActiveDocument(document)}
                    className="rounded border border-line bg-white px-2.5 py-1.5 text-[13px] font-medium text-[#0d6b45] transition hover:border-[#0d6b45] hover:bg-[#eef8f1] dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-300"
                  >
                    {document.action}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {activeDocument ? <DocumentActionModal document={activeDocument} onClose={() => setActiveDocument(null)} /> : null}
    </>
  );
}

function DocumentActionModal({ document, onClose }: { document: ProjectDocument; onClose: () => void }) {
  const isView = document.action === "View";
  const isAttach = document.action === "Attach";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-xl rounded-md border border-line bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-950">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#0d6b45] dark:text-emerald-300">{document.action} Document</div>
            <h3 className="mt-1 text-[12px] font-medium leading-[1.2] text-ink dark:text-white">{document.title}</h3>
            <p className="mt-1 text-[13px] leading-[1.6] text-muted dark:text-slate-400">{document.category} | {document.status} | {document.updated}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded border border-line px-2.5 py-1.5 text-[13px] font-medium text-muted transition hover:border-[#0d6b45] dark:border-slate-700 dark:text-slate-300">
            Close
          </button>
        </div>

        <div className="mt-5 rounded-md border border-line bg-[#f8faf8] p-4 dark:border-slate-800 dark:bg-slate-900">
          {isView ? (
            <div>
              <div className="text-[12px] font-medium leading-[1.2] text-ink dark:text-white">Document Preview</div>
              <p className="mt-2 text-[13px] leading-[1.6] text-muted dark:text-slate-400">Preview will appear here when the reporting and storage workflow is connected.</p>
            </div>
          ) : isAttach ? (
            <div>
              <div className="text-[12px] font-medium leading-[1.2] text-ink dark:text-white">Attachment Placeholder</div>
              <div className="mt-3 rounded-md border border-dashed border-line bg-white p-6 text-center text-[13px] leading-[1.6] text-muted dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
                Upload/dropzone area reserved for {document.category.toLowerCase()}.
              </div>
              <p className="mt-3 text-[11px] leading-[1.6] text-muted dark:text-slate-500">Accepted formats planned: PDF, XLSX, CSV, JPG, PNG, DOCX.</p>
            </div>
          ) : (
            <div>
              <div className="text-[12px] font-medium leading-[1.2] text-ink dark:text-white">Export Placeholder</div>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-[13px] leading-[1.6] text-muted marker:text-[#0d6b45] dark:text-slate-400">
                <li>Project header</li>
                <li>Scenario comparison</li>
                <li>Engineering results snapshot</li>
                <li>Validation and warnings</li>
              </ul>
              <button type="button" disabled className="mt-4 cursor-not-allowed rounded border border-line bg-slate-50 px-3 py-2 text-[13px] font-medium text-muted/70 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500">
                Generate Export
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DocumentStatus({ status }: { status: string }) {
  const className =
    status === "Ready" || status === "Attached"
      ? "border-[#b9dec8] bg-[#eef8f1] text-[#0d6b45]"
      : status === "Draft"
        ? "border-[#f0d690] bg-[#fff8e6] text-[#85620d]"
        : "border-line bg-[#f7f9f7] text-muted";

  return <span className={`rounded border px-2 py-1 text-[11px] font-medium ${className}`}>{status}</span>;
}
