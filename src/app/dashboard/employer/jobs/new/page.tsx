"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Loader2, Briefcase } from "lucide-react";
import { useRouter } from "next/navigation";

export default function NewJobPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [agencyId, setAgencyId] = useState<string | null>(null);
  const router = useRouter();
  
  const { register, handleSubmit, formState: { errors } } = useForm();

  useEffect(() => {
    fetch("/api/agencies/me")
      .then(res => res.json())
      .then(data => {
        if (!data.error) setAgencyId(data.id);
      });
  }, []);

  const onSubmit = async (data: any) => {
    if (!agencyId) {
      alert("You need an agency profile to post jobs.");
      return;
    }
    
    setIsLoading(true);
    const payload = { ...data, agencyId };
    
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    
    setIsLoading(false);
    if (res.ok) {
      router.push("/dashboard/employer/jobs");
    } else {
      const err = await res.json();
      alert(`Error posting job: ${err.error}`);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-brand-navy">Post a New Job</h1>
        <p className="text-brand-navy/60 mt-2">Create a detailed job listing to attract the best talent.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-8 rounded-3xl border border-brand-navy/10 shadow-sm space-y-6">
        <div>
          <label className="block text-sm font-bold text-brand-navy mb-1.5">Job Title</label>
          <input required {...register("title")} placeholder="e.g. Senior Video Editor" className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-cyan" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-brand-navy mb-1.5">Role Category</label>
            <input required {...register("role")} placeholder="e.g. Video Editing" className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-cyan" />
          </div>
          <div>
            <label className="block text-sm font-bold text-brand-navy mb-1.5">Salary Range / Rate</label>
            <input required {...register("salary")} placeholder="e.g. $1000 - $1500 / month" className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-cyan" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-brand-navy mb-1.5">Employment Type</label>
            <select required {...register("employmentType")} className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-cyan">
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-brand-navy mb-1.5">Timezone Requirement</label>
            <input required {...register("timezone")} placeholder="e.g. EST (US Eastern)" className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-cyan" />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-bold text-brand-navy mb-1.5">Required Skills (comma separated)</label>
          <input {...register("skills")} placeholder="e.g. Premiere Pro, After Effects" className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-cyan" />
        </div>

        <div>
          <label className="block text-sm font-bold text-brand-navy mb-1.5">Job Description</label>
          <textarea required rows={6} {...register("description")} placeholder="Describe the responsibilities and requirements..." className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-cyan" />
        </div>

        <div className="pt-4 border-t border-brand-navy/10 flex justify-end">
          <button disabled={isLoading || !agencyId} type="submit" className="bg-brand-cyan text-brand-navy px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-cyan/90 disabled:opacity-50">
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin"/> : <Briefcase className="w-5 h-5"/>}
            Publish Job
          </button>
        </div>
        
        {!agencyId && (
          <p className="text-red-500 text-sm text-right mt-2 font-semibold">You must create an agency in Settings first.</p>
        )}
      </form>
    </div>
  );
}
