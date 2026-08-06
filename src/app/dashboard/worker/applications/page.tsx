"use client";

import { useState, useEffect } from "react";
import { Loader2, Briefcase, Building, XCircle, CheckCircle2, Clock } from "lucide-react";
import { useSession } from "next-auth/react";
import { getPusherClient } from "@/lib/pusher";

export default function WorkerApplicationsPage() {
  const { data: session } = useSession();
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<{title: string, message: string} | null>(null);

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const res = await fetch(`/api/worker/applications`);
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
    fetchApps();
  }, []);

  // Set up Pusher real-time updates
  useEffect(() => {
    if (!session?.user?.id) return;

    const pusher = getPusherClient();
    if (!pusher) return;

    const channelName = `private-worker-${session.user.id}`;
    const channel = pusher.subscribe(channelName);

    channel.bind('status-update', (data: { applicationId: string, newStatus: string, jobTitle: string }) => {
      // Update UI optimistically
      setApplications(prev => prev.map(app => 
        app.id === data.applicationId ? { ...app, status: data.newStatus } : app
      ));

      // Show toast
      setToastMessage({
        title: "Status Updated Live",
        message: `Your application for ${data.jobTitle} is now ${data.newStatus.replace('_', ' ')}`
      });

      // Auto-hide toast
      setTimeout(() => setToastMessage(null), 5000);
    });

    return () => {
      channel.unbind('status-update');
      pusher.unsubscribe(channelName);
    };
  }, [session?.user?.id]);

  const handleWithdraw = async (applicationId: string) => {
    if (!confirm("Are you sure you want to withdraw your application? This action cannot be undone.")) return;

    try {
      const originalApps = [...applications];
      setApplications(apps => apps.map(a => a.id === applicationId ? { ...a, status: 'WITHDRAWN' } : a));

      const res = await fetch(`/api/applications/${applicationId}/withdraw`, { method: "POST" });
      if (!res.ok) {
        setApplications(originalApps); // rollback
        const data = await res.json();
        alert(data.error || "Failed to withdraw");
      }
    } catch (err) {
      alert("Network error.");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'HIRED': return 'bg-green-100 text-green-800 border-green-200';
      case 'REJECTED': return 'bg-red-100 text-red-800 border-red-200';
      case 'WITHDRAWN': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'APPLIED': return 'bg-slate-100 text-slate-800 border-slate-200';
      case 'OFFER': return 'bg-brand-cyan/20 text-brand-cyan border-brand-cyan/30';
      default: return 'bg-blue-50 text-blue-800 border-blue-200';
    }
  };

  if (isLoading) {
    return <div className="p-12 text-center flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-brand-cyan" /></div>;
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 relative">
      <h1 className="text-3xl font-bold text-brand-navy">My Applications</h1>
      
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-brand-navy text-white p-4 rounded-2xl shadow-xl border border-brand-cyan/50 animate-in slide-in-from-bottom-5 fade-in z-50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-cyan/20 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-brand-cyan" />
            </div>
            <div>
              <h4 className="font-bold text-sm">{toastMessage.title}</h4>
              <p className="text-xs text-white/70">{toastMessage.message}</p>
            </div>
          </div>
        </div>
      )}

      {applications.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-black/5">
          <Briefcase className="w-12 h-12 text-brand-navy/30 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-brand-navy mb-2">No applications yet</h3>
          <p className="text-brand-navy/60">Start exploring the job board to find your next role.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map(app => (
            <div key={app.id} className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-md transition-shadow relative overflow-hidden">
              
              {app.status === 'HIRED' && <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>}
              {app.status === 'REJECTED' && <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>}
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-bold text-brand-navy">{app.job?.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wide ${getStatusColor(app.status)}`}>
                    {app.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-brand-navy/60 font-medium">
                  <div className="flex items-center gap-1.5"><Building className="w-4 h-4"/> {app.job?.agency?.name || 'Direct Employer'}</div>
                  <div className="flex items-center gap-1.5"><Clock className="w-4 h-4"/> Applied {new Date(app.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
              
              <div className="flex gap-3">
                {/* Cannot withdraw if in terminal states */}
                {!['HIRED', 'REJECTED', 'WITHDRAWN'].includes(app.status) && (
                  <button 
                    onClick={() => handleWithdraw(app.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl font-bold text-sm transition-colors"
                  >
                    <XCircle className="w-4 h-4"/> Withdraw
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
