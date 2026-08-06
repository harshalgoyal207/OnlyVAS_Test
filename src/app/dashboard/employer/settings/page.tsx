"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Loader2, Building, ShieldCheck } from "lucide-react";

export default function AgencySettingsPage() {
  const [agency, setAgency] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const { register, handleSubmit } = useForm();

  useEffect(() => {
    // In a real app we'd fetch this via API
    // For now we'll simulate fetching the user's agency
    fetch("/api/agencies/me") // We might need to build this endpoint, or just do POST if it doesn't exist
      .then(res => res.json())
      .then(data => {
        if (!data.error) setAgency(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const onCreateAgency = async (data: any) => {
    setIsSaving(true);
    const res = await fetch("/api/agencies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    
    if (res.ok) {
      const newAgency = await res.json();
      setAgency(newAgency);
    }
    setIsSaving(false);
  };

  const onRequestVerification = async () => {
    if (!agency) return;
    const res = await fetch(`/api/agencies/${agency.id}/verify`, { method: "POST" });
    if (res.ok) {
      const { agency: updated } = await res.json();
      setAgency(updated);
    }
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8">
      <h1 className="text-3xl font-bold text-brand-navy">Agency Settings</h1>
      
      {!agency ? (
        <form onSubmit={handleSubmit(onCreateAgency)} className="bg-white p-8 rounded-3xl border border-brand-navy/10 shadow-sm space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2"><Building className="w-5 h-5"/> Create Your Agency</h2>
          <p className="text-brand-navy/60 text-sm">You need an agency profile before you can post jobs or invite team members.</p>
          
          <div>
            <label className="block text-sm font-bold text-brand-navy mb-1.5">Agency Name</label>
            <input required {...register("name")} className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-cyan" />
          </div>
          <div>
            <label className="block text-sm font-bold text-brand-navy mb-1.5">Website</label>
            <input type="url" {...register("website")} className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-cyan" />
          </div>
          <div>
            <label className="block text-sm font-bold text-brand-navy mb-1.5">Description</label>
            <textarea rows={4} {...register("description")} className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-cyan" />
          </div>

          <button disabled={isSaving} className="bg-brand-navy text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-navy/90">
            {isSaving && <Loader2 className="w-4 h-4 animate-spin"/>}
            Create Agency
          </button>
        </form>
      ) : (
        <div className="bg-white p-8 rounded-3xl border border-brand-navy/10 shadow-sm space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xl font-bold text-brand-navy">{agency.name}</h2>
              <p className="text-sm text-brand-navy/60">{agency.website}</p>
            </div>
            
            <div className="flex flex-col items-end gap-2">
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                agency.verificationStatus === 'VERIFIED' ? 'bg-green-100 text-green-700' :
                agency.verificationStatus === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                'bg-slate-100 text-slate-600'
              }`}>
                {agency.verificationStatus}
              </span>
              
              {agency.verificationStatus === 'NOT_STARTED' && (
                <button onClick={onRequestVerification} className="text-xs font-bold text-brand-cyan flex items-center gap-1 hover:underline">
                  <ShieldCheck className="w-3 h-3"/> Request Verification
                </button>
              )}
            </div>
          </div>
          
          <p className="text-sm text-brand-navy/80">{agency.description}</p>
        </div>
      )}
    </div>
  );
}
