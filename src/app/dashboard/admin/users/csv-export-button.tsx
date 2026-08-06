"use client";

import { Download } from "lucide-react";
import { useTransition } from "react";
import { exportUsersCsv } from "@/actions/admin";

export function CsvExportButton() {
  const [isPending, startTransition] = useTransition();

  const handleExport = () => {
    startTransition(async () => {
      try {
        const csvString = await exportUsersCsv();
        const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `onlyvas_users_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (e) {
        console.error("Export failed", e);
      }
    });
  };

  return (
    <button 
      onClick={handleExport}
      disabled={isPending}
      className="flex items-center gap-2 px-4 py-2 bg-brand-cyan text-brand-navy font-bold rounded-lg hover:bg-brand-cyan/90 transition-colors disabled:opacity-50"
    >
      <Download className="w-4 h-4" />
      {isPending ? "Exporting..." : "Export CSV"}
    </button>
  );
}
