"use client";

import { useState } from "react";
import { Search, MapPin, Clock, Loader2, Star, Send } from "lucide-react";
import { useForm } from "react-hook-form";

export default function WorkerSearchPage() {
  const [workers, setWorkers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  
  // A real app would also load the active user's jobs so we can invite them to a specific job
  // We'll mock that UI state
  const [selectedJob, setSelectedJob] = useState<string>("");

  const { register, handleSubmit } = useForm();

  const onSearch = async (data: any) => {
    setIsLoading(true);
    setHasSearched(true);
    
    const params = new URLSearchParams();
    if (data.skills) params.append("skills", data.skills);
    if (data.timezone) params.append("timezone", data.timezone);
    if (data.experience) params.append("experience", data.experience);
    
    const res = await fetch(`/api/workers/search?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setWorkers(data);
    }
    
    setIsLoading(false);
  };

  const inviteWorker = async (workerId: string) => {
    // In a real app we'd fetch the agencyId from context or the me endpoint
    // For demo purposes, we assume we have it
    const res = await fetch("/api/agencies/me");
    if (!res.ok) {
      alert("You need an agency to invite workers.");
      return;
    }
    const agency = await res.json();

    const inviteRes = await fetch("/api/invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agencyId: agency.id,
        workerId: workerId,
        message: "We found your profile and think you'd be a great fit!"
      })
    });

    if (inviteRes.ok) {
      alert("Invitation sent!");
    } else {
      const err = await inviteRes.json();
      alert(`Error: ${err.error}`);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-brand-navy">Discover Talent</h1>
        <p className="text-brand-navy/60 mt-2">Search the OnlyVAs database to find the perfect fit for your agency.</p>
      </div>

      <form onSubmit={handleSubmit(onSearch)} className="bg-white p-6 rounded-3xl border border-brand-navy/10 shadow-sm flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <label className="block text-xs font-bold text-brand-navy mb-1.5">Skills (comma separated)</label>
          <input {...register("skills")} placeholder="e.g. React, Video Editing" className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-cyan" />
        </div>
        <div className="w-full md:w-48">
          <label className="block text-xs font-bold text-brand-navy mb-1.5">Timezone</label>
          <input {...register("timezone")} placeholder="e.g. EST" className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-cyan" />
        </div>
        <div className="w-full md:w-48">
          <label className="block text-xs font-bold text-brand-navy mb-1.5">Experience Level</label>
          <select {...register("experience")} className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-cyan">
            <option value="">Any Level</option>
            <option value="JUNIOR">Junior</option>
            <option value="MID">Mid-Level</option>
            <option value="SENIOR">Senior</option>
          </select>
        </div>
        
        <button type="submit" disabled={isLoading} className="w-full md:w-auto bg-brand-navy text-white px-6 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-brand-navy/90 h-[42px]">
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Search className="w-4 h-4"/>}
          Search
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {hasSearched && workers.length === 0 && !isLoading && (
          <div className="col-span-full py-12 text-center text-brand-navy/60">
            No talent found matching your criteria. Try broadening your search.
          </div>
        )}

        {workers.map((worker) => (
          <div key={worker.id} className="bg-white rounded-3xl p-6 border border-brand-navy/10 shadow-sm hover:shadow-md transition-all flex flex-col h-full">
            <div className="flex items-start gap-4 mb-4">
              {worker.photoUrl || worker.user.image ? (
                <img src={worker.photoUrl || worker.user.image} alt={worker.user.name} className="w-16 h-16 rounded-2xl object-cover" />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-brand-cyan/10 flex items-center justify-center font-bold text-xl text-brand-cyan">
                  {worker.user.name?.[0] || 'T'}
                </div>
              )}
              <div>
                <h3 className="font-bold text-lg text-brand-navy leading-tight">{worker.user.name}</h3>
                <p className="text-brand-cyan font-semibold text-sm mt-1">{worker.careerLevel ? `${worker.careerLevel} Level` : 'Virtual Assistant'}</p>
                <div className="flex items-center gap-1 text-xs text-brand-navy/60 mt-1">
                  <Clock className="w-3 h-3"/> {worker.timezone || 'Flexible TZ'}
                </div>
              </div>
            </div>
            
            <p className="text-sm text-brand-navy/80 mb-4 line-clamp-3 flex-1">
              {worker.bio || "No bio provided."}
            </p>

            <div className="flex flex-wrap gap-2 mb-6">
              {worker.skills?.slice(0, 3).map((s: any) => (
                <span key={s.id} className="bg-slate-100 text-brand-navy/70 text-xs px-2.5 py-1 rounded-lg font-medium">
                  {s.skillName}
                </span>
              ))}
              {(worker.skills?.length || 0) > 3 && (
                <span className="bg-slate-100 text-brand-navy/70 text-xs px-2.5 py-1 rounded-lg font-medium">
                  +{worker.skills.length - 3} more
                </span>
              )}
            </div>

            <button 
              onClick={() => inviteWorker(worker.user.id)}
              className="w-full bg-brand-cyan/10 text-brand-cyan font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-brand-cyan hover:text-white transition-colors"
            >
              <Send className="w-4 h-4" />
              Invite to Apply
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
