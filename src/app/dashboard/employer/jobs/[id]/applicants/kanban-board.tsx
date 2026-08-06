"use client";

import { useState } from "react";
import { updateApplicationStatus } from "@/actions/applications";
import { UserCircle, FileText } from "lucide-react";
import { MessageButton } from "./message-button";
import { ReviewButton } from "./review-button";
import { TrialButton } from "./trial-button";

const COLUMNS = [
  { id: "APPLIED", title: "Applied" },
  { id: "UNDER_REVIEW", title: "Under Review" },
  { id: "INTERVIEW", title: "Interviewing" },
  { id: "HIRED", title: "Hired" },
  { id: "REJECTED", title: "Rejected" }
];

export function KanbanBoard({ initialApplicants, jobId }: { initialApplicants: any[], jobId: string }) {
  const [applicants, setApplicants] = useState(initialApplicants);
  const [draggedAppId, setDraggedAppId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, appId: string) => {
    setDraggedAppId(appId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = async (e: React.DragEvent, statusId: string) => {
    e.preventDefault();
    if (!draggedAppId) return;

    const appToMove = applicants.find(a => a.id === draggedAppId);
    if (!appToMove || appToMove.status === statusId) {
      setDraggedAppId(null);
      return;
    }

    // Optimistic update
    setApplicants(prev => prev.map(app => 
      app.id === draggedAppId ? { ...app, status: statusId } : app
    ));
    setDraggedAppId(null);

    // Persist
    const result = await updateApplicationStatus(draggedAppId, statusId);
    if (!result.success) {
      // Revert on failure
      alert(result.error);
      setApplicants(initialApplicants);
    }
  };

  return (
    <div className="flex gap-6 overflow-x-auto pb-8 snap-x">
      {COLUMNS.map(col => {
        const columnApps = applicants.filter(a => a.status === col.id);
        
        return (
          <div 
            key={col.id} 
            className="flex-shrink-0 w-80 bg-slate-50 rounded-2xl p-4 flex flex-col snap-start border border-brand-navy/5"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, col.id)}
          >
            <div className="flex justify-between items-center mb-4 px-2">
              <h3 className="font-bold text-brand-navy">{col.title}</h3>
              <span className="bg-brand-navy/10 text-brand-navy text-xs font-bold px-2 py-0.5 rounded-full">
                {columnApps.length}
              </span>
            </div>
            
            <div className="flex-1 flex flex-col gap-3 min-h-[200px]">
              {columnApps.map(app => (
                <div 
                  key={app.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, app.id)}
                  className={`bg-white p-4 rounded-xl shadow-sm border border-brand-navy/10 cursor-grab active:cursor-grabbing hover:border-brand-cyan/50 transition-colors ${draggedAppId === app.id ? 'opacity-50' : 'opacity-100'}`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-cyan to-brand-navy flex items-center justify-center text-white font-bold shrink-0 text-sm">
                      {app.worker.name?.[0]?.toUpperCase() || "W"}
                    </div>
                    <div>
                      <div className="font-bold text-brand-navy text-sm leading-tight">{app.worker.name}</div>
                      <div className="text-xs text-brand-navy/60 truncate max-w-[160px]">{app.worker.email}</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <MessageButton workerId={app.workerId} />
                    {app.status === "HIRED" && (
                      <ReviewButton jobId={jobId} revieweeId={app.workerId} />
                    )}
                    {app.status === "INTERVIEW" && (
                      <TrialButton jobId={jobId} workerId={app.workerId} />
                    )}
                  </div>
                </div>
              ))}

              {columnApps.length === 0 && (
                <div className="flex-1 border-2 border-dashed border-brand-navy/10 rounded-xl flex items-center justify-center text-brand-navy/40 text-xs font-semibold p-4 text-center">
                  Drop candidates here
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
