"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Filter, ShieldCheck, MapPin, Briefcase, ChevronRight, Video } from "lucide-react";
import Link from "next/link";

export function SearchClient({ 
  initialResults, 
  initialQuery,
  initialAvailability,
  initialLevel
}: { 
  initialResults: any[],
  initialQuery: string,
  initialAvailability: string,
  initialLevel: string
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [availability, setAvailability] = useState(initialAvailability);
  const [level, setLevel] = useState(initialLevel);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (availability) params.set("availability", availability);
    if (level) params.set("level", level);
    
    router.push(`/dashboard/employer/search?${params.toString()}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Filters Sidebar */}
      <div className="lg:col-span-1 space-y-6">
        <form onSubmit={handleSearch} className="bg-white rounded-3xl p-6 border border-brand-navy/5 shadow-sm space-y-6">
          <div className="flex items-center gap-2 font-bold text-brand-navy border-b border-brand-navy/10 pb-4">
            <Filter className="w-5 h-5 text-brand-cyan" />
            Filters
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-navy/60 uppercase tracking-wider mb-2">Keywords</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-brand-navy/40" />
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Skills, tools..."
                className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl pl-9 pr-4 py-2 text-sm text-brand-navy focus:outline-none focus:border-brand-cyan transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-navy/60 uppercase tracking-wider mb-2">Availability</label>
            <select 
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2 text-sm text-brand-navy focus:outline-none focus:border-brand-cyan transition-all appearance-none"
            >
              <option value="">Any Availability</option>
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="PROJECT_BASED">Project Based</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-navy/60 uppercase tracking-wider mb-2">Career Level</label>
            <select 
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2 text-sm text-brand-navy focus:outline-none focus:border-brand-cyan transition-all appearance-none"
            >
              <option value="">Any Level</option>
              <option value="JUNIOR">Junior (1-3 yrs)</option>
              <option value="MID">Mid-Level (3-5 yrs)</option>
              <option value="SENIOR">Senior (5+ yrs)</option>
              <option value="EXPERT">Expert</option>
            </select>
          </div>

          <button 
            type="submit" 
            className="w-full bg-brand-navy text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-brand-navy/90 transition-colors"
          >
            Apply Filters
          </button>
        </form>
      </div>

      {/* Results */}
      <div className="lg:col-span-3 space-y-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-lg font-bold text-brand-navy">
            {initialResults.length} {initialResults.length === 1 ? 'Candidate' : 'Candidates'} Found
          </h2>
        </div>

        {initialResults.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-3xl border border-brand-navy/5 shadow-sm">
            <Search className="w-12 h-12 text-brand-navy/20 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-brand-navy mb-2">No talent matches your criteria</h3>
            <p className="text-brand-navy/60 text-sm max-w-md mx-auto">Try adjusting your filters or search terms to see more results.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {initialResults.map((talent) => (
              <div key={talent.id} className="bg-white rounded-2xl p-6 border border-brand-navy/5 shadow-sm hover:border-brand-cyan/30 hover:shadow-md transition-all group flex flex-col md:flex-row gap-6">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-brand-cyan to-brand-navy flex items-center justify-center text-white text-2xl font-bold shrink-0">
                    {talent.name?.[0]?.toUpperCase() || "U"}
                  </div>
                  {talent.verification?.status === "VERIFIED" && (
                    <div className="flex items-center gap-1 text-[10px] font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full uppercase">
                      <ShieldCheck className="w-3 h-3" /> Verified
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="text-xl font-bold text-brand-navy group-hover:text-brand-cyan transition-colors">
                        {talent.name}
                      </h3>
                      <p className="text-brand-navy/70 text-sm font-medium mt-1">
                        {talent.workerProfile?.bio || "Available for work"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-brand-navy/60 mb-4 mt-3">
                    {talent.workerProfile?.timezone && (
                      <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4"/> {talent.workerProfile.timezone}</span>
                    )}
                    {talent.workerProfile?.careerLevel && (
                      <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4"/> {talent.workerProfile.careerLevel}</span>
                    )}
                    {talent.workerProfile?.videoIntroUrl && (
                      <span className="flex items-center gap-1.5 text-brand-cyan"><Video className="w-4 h-4"/> Video Intro</span>
                    )}
                  </div>

                  {talent.workerProfile?.skills && (
                    <div className="flex flex-wrap gap-2">
                      {talent.workerProfile.skills.split(',').map((skill: string, idx: number) => (
                        <span key={idx} className="px-2.5 py-1 bg-slate-100 text-brand-navy/70 text-xs font-semibold rounded-lg border border-brand-navy/5">
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="flex md:flex-col justify-center gap-3 border-t md:border-t-0 md:border-l border-brand-navy/10 pt-4 md:pt-0 md:pl-6 shrink-0">
                  <Link href={`/dashboard/employer/search/${talent.id}`}>
                    <button className="w-full bg-brand-cyan text-brand-navy px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-brand-cyan/90 transition-colors flex items-center justify-center gap-2">
                      View Profile <ChevronRight className="w-4 h-4" />
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
