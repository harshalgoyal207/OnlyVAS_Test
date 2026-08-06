"use client";

import { useState } from "react";
import { updateApplicationStatus } from "@/actions/pipeline";
import { ChevronDown, Loader2 } from "lucide-react";

const STATUSES = ["APPLIED", "UNDER_REVIEW", "INTERVIEW", "REJECTED", "HIRED"];

export function StatusDropdown({ applicationId, currentStatus }: { applicationId: string, currentStatus: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    if (newStatus === currentStatus) {
      setIsOpen(false);
      return;
    }
    
    setIsLoading(true);
    await updateApplicationStatus(applicationId, newStatus);
    setIsLoading(false);
    setIsOpen(false);
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case "APPLIED": return "bg-blue-100 text-blue-800 border-blue-200";
      case "UNDER_REVIEW": return "bg-amber-100 text-amber-800 border-amber-200";
      case "INTERVIEW": return "bg-purple-100 text-purple-800 border-purple-200";
      case "HIRED": return "bg-green-100 text-green-800 border-green-200";
      case "REJECTED": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        disabled={isLoading}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold border transition-colors ${getStatusColor(currentStatus)} hover:opacity-80`}
      >
        {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : currentStatus.replace('_', ' ')}
        <ChevronDown className="w-3 h-3" />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-1 right-0 w-36 bg-white border border-brand-navy/10 rounded-lg shadow-lg z-10 overflow-hidden">
          {STATUSES.map(status => (
            <button
              key={status}
              onClick={() => handleStatusChange(status)}
              className={`w-full text-left px-4 py-2 text-xs font-bold hover:bg-slate-50 transition-colors ${status === currentStatus ? 'text-brand-cyan' : 'text-brand-navy/70'}`}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
