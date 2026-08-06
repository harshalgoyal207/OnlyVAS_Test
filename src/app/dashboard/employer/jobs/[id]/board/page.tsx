"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Loader2, Kanban, MapPin, XCircle } from "lucide-react";
import { ProposeInterviewModal } from "@/components/ProposeInterviewModal";
import { ProposeTrialModal } from "@/components/ProposeTrialModal";
import { SuggestedCandidatesWidget } from "@/components/SuggestedCandidatesWidget";

// Kanban Columns mapping
const COLUMNS = [
  { id: 'APPLIED', title: 'Applied', color: 'border-slate-200 bg-slate-50' },
  { id: 'UNDER_REVIEW', title: 'Under Review', color: 'border-blue-200 bg-blue-50' },
  { id: 'ASSESSMENT', title: 'Assessment', color: 'border-purple-200 bg-purple-50' },
  { id: 'INTERVIEW', title: 'Interview', color: 'border-amber-200 bg-amber-50' },
  { id: 'TRIAL_SHIFT', title: 'Trial Shift', color: 'border-orange-200 bg-orange-50' },
  { id: 'OFFER', title: 'Offer', color: 'border-brand-cyan/30 bg-brand-cyan/5' },
  { id: 'HIRED', title: 'Hired', color: 'border-green-200 bg-green-50' },
  { id: 'REJECTED', title: 'Rejected', color: 'border-red-200 bg-red-50' },
  { id: 'WITHDRAWN', title: 'Withdrawn', color: 'border-gray-200 bg-gray-100' },
];

// Valid transitions mapping (copied from backend)
const VALID_TRANSITIONS: Record<string, string[]> = {
  APPLIED: ['UNDER_REVIEW', 'REJECTED', 'WITHDRAWN'],
  UNDER_REVIEW: ['ASSESSMENT', 'INTERVIEW', 'REJECTED', 'WITHDRAWN'],
  ASSESSMENT: ['INTERVIEW', 'REJECTED', 'WITHDRAWN'],
  INTERVIEW: ['TRIAL_SHIFT', 'OFFER', 'REJECTED', 'WITHDRAWN'],
  TRIAL_SHIFT: ['OFFER', 'REJECTED', 'WITHDRAWN'],
  OFFER: ['HIRED', 'REJECTED', 'WITHDRAWN'],
  HIRED: [], // Terminal
  REJECTED: [], // Terminal
  WITHDRAWN: [], // Terminal
};

export default function EmployerKanbanBoard() {
  const { id } = useParams();
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [draggedAppId, setDraggedAppId] = useState<string | null>(null);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await fetch(`/api/jobs/${id}/applications`);
        if (res.ok) {
          const data = await res.json();
          setApplications(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchApplications();
  }, [id]);

  const handleDragStart = (e: React.DragEvent, appId: string) => {
    setDraggedAppId(appId);
    e.dataTransfer.setData('text/plain', appId);
    // Allow time for the UI to update the dragging visual
    setTimeout(() => {
      const el = document.getElementById(`app-${appId}`);
      if (el) el.classList.add('opacity-50');
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent, appId: string) => {
    setDraggedAppId(null);
    const el = document.getElementById(`app-${appId}`);
    if (el) el.classList.remove('opacity-50');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    const appId = e.dataTransfer.getData('text/plain');
    if (!appId) return;

    const app = applications.find(a => a.id === appId);
    if (!app) return;
    if (app.status === targetStatus) return;

    // Validate state machine locally first
    if (!VALID_TRANSITIONS[app.status]?.includes(targetStatus)) {
      alert(`Illegal move: Cannot move from ${app.status} to ${targetStatus}`);
      return;
    }

    // Optimistic Update
    const originalApps = [...applications];
    setApplications(apps => apps.map(a => a.id === appId ? { ...a, status: targetStatus } : a));

    // Special handlers for terminal states to use their specific endpoints
    let endpoint = `/api/applications/${appId}/status`;
    let method = "PATCH";
    let body = JSON.stringify({ status: targetStatus });

    if (targetStatus === 'REJECTED') {
      endpoint = `/api/applications/${appId}/reject`;
      method = "POST";
      body = "{}";
    }

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body
      });

      if (!res.ok) {
        // Rollback
        setApplications(originalApps);
        const data = await res.json();
        alert(`Failed to update status: ${data.error}`);
      }
    } catch (err) {
      setApplications(originalApps);
      alert("Network error. Changes reverted.");
    }
  };

  if (isLoading) {
    return <div className="p-12 text-center flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-brand-cyan" /></div>;
  }

  return (
    <div className="p-6 h-[calc(100vh-100px)] flex flex-col">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-brand-navy flex items-center gap-2">
          <Kanban className="w-8 h-8"/> Pipeline
        </h1>
        <p className="text-brand-navy/60">Drag and drop applications to update their status.</p>
        <SuggestedCandidatesWidget jobId={jobId} />
      </div>

      <div className="flex gap-6 overflow-x-auto pb-4 flex-1 items-start">
        {COLUMNS.map(column => {
          const columnApps = applications.filter(a => a.status === column.id);
          
          return (
            <div 
              key={column.id}
              className={`flex-shrink-0 w-80 rounded-2xl border ${column.color} flex flex-col max-h-full`}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
            >
              <div className="p-4 border-b border-black/5 flex justify-between items-center bg-white/50 rounded-t-2xl">
                <h3 className="font-bold text-sm text-brand-navy">{column.title}</h3>
                <span className="text-xs font-bold bg-white px-2 py-0.5 rounded-full text-brand-navy/60">{columnApps.length}</span>
              </div>
              
              <div className="p-3 overflow-y-auto flex-1 space-y-3 min-h-[150px]">
                {columnApps.map(app => (
                  <div
                    key={app.id}
                    id={`app-${app.id}`}
                    draggable={!['HIRED', 'REJECTED', 'WITHDRAWN'].includes(app.status)}
                    onDragStart={(e) => handleDragStart(e, app.id)}
                    onDragEnd={(e) => handleDragEnd(e, app.id)}
                    className={`bg-white p-4 rounded-xl border border-black/5 shadow-sm 
                      ${['HIRED', 'REJECTED', 'WITHDRAWN'].includes(app.status) ? 'cursor-not-allowed opacity-75' : 'cursor-grab active:cursor-grabbing hover:border-brand-cyan/40 hover:shadow-md transition-all'}`
                    }
                  >
                    <div className="flex items-center gap-3 mb-3">
                      {app.worker?.image ? (
                        <img src={app.worker.image} alt="Avatar" className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-brand-cyan/20 flex items-center justify-center text-brand-cyan font-bold">
                          {app.worker?.name?.[0] || 'W'}
                        </div>
                      )}
                      <div>
                        <h4 className="font-bold text-sm text-brand-navy leading-tight">{app.worker?.name || 'Unknown User'}</h4>
                        <p className="text-[10px] text-brand-navy/50">{app.worker?.workerProfile?.careerLevel || 'No level'} • {app.worker?.workerProfile?.timezone || 'No TZ'}</p>
                      </div>
                    </div>
                    
                    <div className="text-xs text-brand-navy/70 line-clamp-2">
                      {app.coverLetter || "No cover letter provided."}
                    </div>
                    
                    {app.worker?.workerProfile?.skills && (
                      <div className="mt-3 flex gap-1.5 flex-wrap">
                        {app.worker.workerProfile.skills.slice(0,2).map((s: any) => (
                          <span key={s.id} className="text-[10px] font-medium bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                            {s.skillName}
                          </span>
                        ))}
                        {app.worker.workerProfile.skills.length > 2 && (
                          <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                            +{app.worker.workerProfile.skills.length - 2}
                          </span>
                        )}
                      </div>
                    )}
                    
                    {app.status === 'INTERVIEW' && (
                      <ProposeInterviewModal applicationId={app.id} />
                    )}
                    
                    {app.status === 'TRIAL_SHIFT' && (
                      <ProposeTrialModal applicationId={app.id} />
                    )}
                  </div>
                ))}
                
                {columnApps.length === 0 && (
                  <div className="h-full flex items-center justify-center text-xs text-brand-navy/30 font-medium py-8 border-2 border-dashed border-black/5 rounded-xl">
                    Drop here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
