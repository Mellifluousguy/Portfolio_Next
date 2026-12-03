"use client";

import { Download, ExternalLink, FileText } from "lucide-react";

export default function ResumeApp({ isLight }) {
  const borderCol = isLight ? "border-slate-900/10" : "border-white/10";
  const barBg = isLight ? "bg-slate-900/[0.04]" : "bg-white/[0.04]";

  return (
    <div className="flex flex-col h-full min-h-[420px]">
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b ${borderCol} ${barBg}`}
      >
        <div className="flex items-center gap-2 text-xs">
          <FileText size={15} className="text-rose-400" />
          <span className="font-medium">Mohit-CV.pdf</span>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/Mohit-CV.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${borderCol} hover:bg-white/10 transition`}
          >
            <ExternalLink size={13} />
            Open Tab
          </a>
          <a
            href="/Mohit-CV.pdf"
            download="Mohit-CV.pdf"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
          >
            <Download size={13} />
            Download PDF
          </a>
        </div>
      </div>

      <div className="flex-1 min-h-0 bg-slate-900/50">
        <iframe
          src="/Mohit-CV.pdf#view=FitH"
          title="Mohit Gupta Resume"
          className="w-full h-full min-h-[380px] border-0"
        />
      </div>
    </div>
  );
}
