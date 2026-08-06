"use client";

import { useState } from "react";
import { Loader2, Save, Monitor, Wifi, Headphones, X, Plus } from "lucide-react";
import { R2Uploader } from "@/components/ui/r2-uploader";
import { useForm } from "react-hook-form";

export function ProfileForm({ initialData }: { initialData: any }) {
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [photoUrl, setPhotoUrl] = useState(initialData?.photoUrl || "");
  const [videoUrl, setVideoUrl] = useState(initialData?.videoIntroUrl || "");
  
  // Local state for relations to avoid full page reloads
  const [skills, setSkills] = useState<any[]>(initialData?.skills || []);
  const [languages, setLanguages] = useState<any[]>(initialData?.languages || []);
  const [employment, setEmployment] = useState<any[]>(initialData?.employmentHistory || []);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      bio: initialData?.bio || "",
      timezone: initialData?.timezone || "",
      availability: initialData?.availability || "",
      expectedSalaryMin: initialData?.expectedSalaryMin || "",
      expectedSalaryMax: initialData?.expectedSalaryMax || "",
      careerLevel: initialData?.careerLevel || "",
      portfolioLinks: initialData?.portfolioLinks || "",
      pcSpecs: initialData?.pcSpecs || "",
      ram: initialData?.ram || "",
      internetSpeed: initialData?.internetSpeed || "",
      headset: initialData?.headset || "",
      backupInternet: initialData?.backupInternet || "",
      workspace: initialData?.workspace || "",
    }
  });

  const onSubmitBaseProfile = async (data: any) => {
    setIsLoading(true);
    setSuccess(false);

    try {
      // Convert salary to numbers
      const payload = {
        ...data,
        expectedSalaryMin: data.expectedSalaryMin ? parseInt(data.expectedSalaryMin) : null,
        expectedSalaryMax: data.expectedSalaryMax ? parseInt(data.expectedSalaryMax) : null,
        photoUrl,
        videoIntroUrl: videoUrl,
      };

      const res = await fetch("/api/workers/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Failed to update profile");
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert("Error saving profile");
    } finally {
      setIsLoading(false);
    }
  };

  const addSkill = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const skillName = formData.get("skillName") as string;
    
    if (!skillName) return;
    
    const res = await fetch("/api/workers/me/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skillName })
    });
    
    if (res.ok) {
      const newSkill = await res.json();
      setSkills([...skills, newSkill]);
      (e.target as HTMLFormElement).reset();
    }
  };

  const removeSkill = async (id: string) => {
    const res = await fetch(`/api/workers/me/skills?id=${id}`, { method: "DELETE" });
    if (res.ok) setSkills(skills.filter(s => s.id !== id));
  };

  const addLanguage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const language = formData.get("language") as string;
    const proficiency = formData.get("proficiency") as string;
    
    if (!language || !proficiency) return;
    
    const res = await fetch("/api/workers/me/languages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language, proficiency })
    });
    
    if (res.ok) {
      const newLang = await res.json();
      setLanguages([...languages, newLang]);
      (e.target as HTMLFormElement).reset();
    }
  };

  const removeLanguage = async (id: string) => {
    const res = await fetch(`/api/workers/me/languages?id=${id}`, { method: "DELETE" });
    if (res.ok) setLanguages(languages.filter(l => l.id !== id));
  };

  const addEmployment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = {
      companyName: formData.get("companyName"),
      roleTitle: formData.get("roleTitle"),
      startDate: new Date(formData.get("startDate") as string).toISOString(),
      endDate: formData.get("endDate") ? new Date(formData.get("endDate") as string).toISOString() : null,
      description: formData.get("description"),
    };
    
    const res = await fetch("/api/workers/me/employment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    
    if (res.ok) {
      const newEmp = await res.json();
      setEmployment([newEmp, ...employment]);
      (e.target as HTMLFormElement).reset();
    }
  };

  const removeEmployment = async (id: string) => {
    const res = await fetch(`/api/workers/me/employment?id=${id}`, { method: "DELETE" });
    if (res.ok) setEmployment(employment.filter(emp => emp.id !== id));
  };

  return (
    <div className="space-y-12">
      {success && (
        <div className="p-4 bg-green-50 text-green-800 rounded-xl text-sm font-semibold border border-green-200 sticky top-4 z-50 shadow-sm">
          Base Profile updated successfully!
        </div>
      )}

      {/* Base Profile Form */}
      <form onSubmit={handleSubmit(onSubmitBaseProfile)} className="space-y-8 bg-white p-8 rounded-[32px] border border-brand-navy/10 shadow-sm">
        <div className="flex justify-between items-center mb-6 border-b border-brand-navy/10 pb-4">
          <h3 className="text-xl font-bold text-brand-navy">Basic Information</h3>
          <button 
            type="submit" 
            disabled={isLoading}
            className="flex items-center gap-2 bg-brand-navy text-white px-6 py-2.5 rounded-xl font-bold hover:bg-brand-navy/90 transition-colors shadow-sm disabled:opacity-70"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isLoading ? 'Saving...' : 'Save Base Profile'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div>
              <label className="block text-sm font-bold text-brand-navy mb-1.5">Profile Photo</label>
              {photoUrl ? (
                <div className="relative group rounded-xl overflow-hidden aspect-square border border-brand-navy/10">
                  <img src={photoUrl} alt="Profile" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button type="button" onClick={() => setPhotoUrl("")} className="bg-red-500 text-white p-2 rounded-lg"><X className="w-5 h-5"/></button>
                  </div>
                </div>
              ) : (
                <R2Uploader onUploadSuccess={setPhotoUrl} accept="image/*" label="Upload Photo" />
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-brand-navy mb-1.5">Video Intro</label>
              {videoUrl ? (
                <div className="relative group rounded-xl overflow-hidden aspect-video border border-brand-navy/10">
                  <video src={videoUrl} controls className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button type="button" onClick={() => setVideoUrl("")} className="bg-red-500 text-white p-2 rounded-lg"><X className="w-5 h-5"/></button>
                  </div>
                </div>
              ) : (
                <R2Uploader onUploadSuccess={setVideoUrl} accept="video/*" label="Upload Video Intro" />
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div>
              <label className="block text-sm font-bold text-brand-navy mb-1.5">Bio / Tagline</label>
              <textarea 
                {...register("bio")}
                rows={3}
                placeholder="Briefly describe your expertise..."
                className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-1.5">Availability</label>
                <select 
                  {...register("availability")}
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
                >
                  <option value="">Select...</option>
                  <option value="FULL_TIME">Full Time (40h/w)</option>
                  <option value="PART_TIME">Part Time (20h/w)</option>
                  <option value="PROJECT_BASED">Project Based</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-1.5">Career Level</label>
                <select 
                  {...register("careerLevel")}
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
                >
                  <option value="">Select...</option>
                  <option value="JUNIOR">Junior (1-3 yrs)</option>
                  <option value="MID">Mid-Level (3-5 yrs)</option>
                  <option value="SENIOR">Senior (5+ yrs)</option>
                  <option value="EXPERT">Expert</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-1.5">Min Salary (USD/mo)</label>
                <input 
                  type="number" 
                  {...register("expectedSalaryMin")}
                  placeholder="e.g. 1500"
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-1.5">Max Salary (USD/mo)</label>
                <input 
                  type="number" 
                  {...register("expectedSalaryMax")}
                  placeholder="e.g. 2500"
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-1.5">Timezone</label>
                <input 
                  type="text" 
                  {...register("timezone")}
                  placeholder="e.g. EST"
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-brand-navy mb-1.5">Portfolio Links (comma separated)</label>
              <input 
                type="text" 
                {...register("portfolioLinks")}
                placeholder="e.g. https://behance.net/myportfolio"
                className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Infrastructure */}
        <div className="mt-8 pt-8 border-t border-brand-navy/10">
          <h3 className="text-lg font-bold text-brand-navy mb-4 flex items-center gap-2">
            <Monitor className="w-5 h-5 text-brand-cyan" /> Infrastructure & Setup
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-1.5">PC/Laptop Specs</label>
                <input 
                  type="text" 
                  {...register("pcSpecs")}
                  placeholder="e.g. MacBook Pro M1, Windows 11 i7"
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-1.5">RAM Capacity</label>
                <input 
                  type="text" 
                  {...register("ram")}
                  placeholder="e.g. 16GB"
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-1.5 flex items-center gap-1"><Headphones className="w-4 h-4"/> Headset</label>
                <input 
                  type="text" 
                  {...register("headset")}
                  placeholder="e.g. Jabra Evolve 20"
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-1.5 flex items-center gap-1"><Wifi className="w-4 h-4"/> Primary Internet Speed</label>
                <input 
                  type="text" 
                  {...register("internetSpeed")}
                  placeholder="e.g. 100 Mbps Fiber"
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-1.5">Backup Internet Setup</label>
                <input 
                  type="text" 
                  {...register("backupInternet")}
                  placeholder="e.g. 5G Mobile Hotspot"
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-1.5">Workspace Environment</label>
                <input 
                  type="text" 
                  {...register("workspace")}
                  placeholder="e.g. Dedicated Home Office"
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
                />
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Relational Data Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Skills */}
        <div className="bg-white p-8 rounded-[32px] border border-brand-navy/10 shadow-sm">
          <h3 className="text-xl font-bold text-brand-navy mb-6">Skills</h3>
          <div className="flex flex-wrap gap-2 mb-6">
            {skills.map(s => (
              <span key={s.id} className="bg-brand-cyan/10 text-brand-cyan px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-2">
                {s.skillName}
                <button onClick={() => removeSkill(s.id)} className="hover:text-brand-navy"><X className="w-3 h-3"/></button>
              </span>
            ))}
            {skills.length === 0 && <p className="text-sm text-gray-400">No skills added yet.</p>}
          </div>
          <form onSubmit={addSkill} className="flex gap-2">
            <input name="skillName" required placeholder="Add a skill..." className="flex-1 bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-brand-cyan" />
            <button type="submit" className="bg-brand-navy text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-brand-navy/90"><Plus className="w-4 h-4"/></button>
          </form>
        </div>

        {/* Languages */}
        <div className="bg-white p-8 rounded-[32px] border border-brand-navy/10 shadow-sm">
          <h3 className="text-xl font-bold text-brand-navy mb-6">Languages</h3>
          <div className="space-y-3 mb-6">
            {languages.map(l => (
              <div key={l.id} className="flex items-center justify-between bg-slate-50 px-4 py-3 rounded-xl border border-brand-navy/5">
                <div>
                  <span className="font-bold text-brand-navy text-sm">{l.language}</span>
                  <span className="text-brand-navy/60 text-xs ml-2">— {l.proficiency}</span>
                </div>
                <button onClick={() => removeLanguage(l.id)} className="text-red-400 hover:text-red-600"><X className="w-4 h-4"/></button>
              </div>
            ))}
            {languages.length === 0 && <p className="text-sm text-gray-400">No languages added yet.</p>}
          </div>
          <form onSubmit={addLanguage} className="flex gap-2">
            <input name="language" required placeholder="Language" className="flex-1 bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-brand-cyan" />
            <select name="proficiency" required className="bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-brand-cyan">
              <option value="Native">Native</option>
              <option value="Fluent">Fluent</option>
              <option value="Conversational">Conversational</option>
              <option value="Basic">Basic</option>
            </select>
            <button type="submit" className="bg-brand-navy text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-brand-navy/90"><Plus className="w-4 h-4"/></button>
          </form>
        </div>

      </div>

      {/* Employment History */}
      <div className="bg-white p-8 rounded-[32px] border border-brand-navy/10 shadow-sm">
        <h3 className="text-xl font-bold text-brand-navy mb-6">Employment History</h3>
        
        <div className="space-y-4 mb-8">
          {employment.map(emp => (
            <div key={emp.id} className="p-5 border border-brand-navy/10 rounded-2xl bg-slate-50 relative group">
              <button onClick={() => removeEmployment(emp.id)} className="absolute top-4 right-4 text-brand-navy/30 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-5 h-5"/></button>
              <h4 className="font-bold text-brand-navy text-lg">{emp.roleTitle} at {emp.companyName}</h4>
              <p className="text-brand-cyan text-sm font-semibold mb-3">
                {new Date(emp.startDate).toLocaleDateString()} - {emp.endDate ? new Date(emp.endDate).toLocaleDateString() : 'Present'}
              </p>
              {emp.description && <p className="text-brand-navy/70 text-sm">{emp.description}</p>}
            </div>
          ))}
          {employment.length === 0 && <p className="text-sm text-gray-400">No employment history added yet.</p>}
        </div>

        <form onSubmit={addEmployment} className="border-t border-brand-navy/10 pt-6 space-y-4">
          <h4 className="font-bold text-brand-navy mb-4">Add Experience</h4>
          <div className="grid grid-cols-2 gap-4">
            <input name="companyName" required placeholder="Company Name" className="bg-white border border-brand-navy/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-brand-cyan" />
            <input name="roleTitle" required placeholder="Role Title" className="bg-white border border-brand-navy/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-brand-cyan" />
            <div className="flex flex-col">
              <label className="text-xs text-brand-navy/60 mb-1">Start Date</label>
              <input name="startDate" type="date" required className="bg-white border border-brand-navy/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-brand-cyan" />
            </div>
            <div className="flex flex-col">
              <label className="text-xs text-brand-navy/60 mb-1">End Date (Leave blank if present)</label>
              <input name="endDate" type="date" className="bg-white border border-brand-navy/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-brand-cyan" />
            </div>
          </div>
          <textarea name="description" placeholder="Description of your responsibilities..." rows={3} className="w-full bg-white border border-brand-navy/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-cyan" />
          <div className="flex justify-end">
            <button type="submit" className="flex items-center gap-2 bg-brand-navy text-white px-6 py-2.5 rounded-xl font-bold hover:bg-brand-navy/90 transition-colors">
              <Plus className="w-4 h-4"/> Add Entry
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}
