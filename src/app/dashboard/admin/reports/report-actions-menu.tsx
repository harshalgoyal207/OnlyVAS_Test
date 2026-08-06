"use client";

import { useTransition } from "react";
import { resolveReport } from "@/actions/admin";
import { CheckCircle, XCircle } from "lucide-react";

export function ReportActionsMenu({ reportId, currentStatus }: { reportId: string, currentStatus: string }) {
  const [isPending, startTransition] = useTransition();

  if (currentStatus !== "OPEN") return null;

  return (
    <div className="flex flex-col gap-2 w-full">
      <button 
        onClick={() => startTransition(() => resolveReport(reportId, "RESOLVED"))}
        disabled={isPending}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg transition-colors disabled:opacity-50 text-sm"
      >
        <CheckCircle className="w-4 h-4" />
        Resolve Report
      </button>
      
      <button 
        onClick={() => startTransition(() => resolveReport(reportId, "DISMISSED"))}
        disabled={isPending}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors disabled:opacity-50 text-sm"
      >
        <XCircle className="w-4 h-4" />
        Dismiss
      </button>
    </div>
  );
}
