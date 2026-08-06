"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Briefcase, MapPin, DollarSign, Clock } from "lucide-react";
import Link from "next/link";

export function JobsClient({ 
  initialJobs, 
  initialQuery,
  initialType,
  initialRole,
  initialTimezone
}: { 
  initialJobs: any[],
  initialQuery: string,
  initialType: string,
  initialRole: string,
  initialTimezone: string
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState(initialType);
  const [role, setRole] = useState(initialRole);
  const [timezone, setTimezone] = useState(initialTimezone);

  const applyFilters = (newParams: Record<string, string>) => {
    const params = new URLSearchParams();
    
    const currentParams = { q: query, type, role, timezone, ...newParams };
    
    if (currentParams.q) params.set("q", currentParams.q);
    if (currentParams.type) params.set("type", currentParams.type);
    if (currentParams.role) params.set("role", currentParams.role);
    if (currentParams.timezone) params.set("timezone", currentParams.timezone);
    
    router.push(`/jobs?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters({});
  };

  return (
    <>
      <div className="bg-brand-navy py-20 px-6 mt-[-8rem] mb-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh-bg opacity-10" />
        <div className="max-w-5xl mx-auto relative z-10 text-center pt-8">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6">Find Your Next Role</h1>
          <p className="text-xl text-brand-cyan/90 mb-10 max-w-2xl mx-auto">
            Discover premium remote opportunities from verified creator agencies around the world.
          </p>

          <form onSubmit={handleSearch} className="max-w-3xl mx-auto bg-white p-2 rounded-2xl flex flex-col md:flex-row shadow-2xl">
            <div className="flex-1 flex items-center px-4 py-2 border-b md:border-b-0 md:border-r border-brand-navy/10">
              <Search className="w-5 h-5 text-brand-navy/40 mr-3" />
              <input 
                type="text" 
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Job title, keyword, or company" 
                className="w-full bg-transparent border-none focus:outline-none text-brand-navy placeholder:text-brand-navy/40"
              />
            </div>
            <button type="submit" className="bg-brand-cyan text-brand-navy px-8 py-4 rounded-xl font-bold hover:bg-brand-cyan/90 transition-colors m-2 md:m-0 md:ml-2">
              Search Jobs
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-8">
          <div>
            <h3 className="font-bold text-brand-navy mb-4">Job Type</h3>
            <div className="space-y-3">
              {['Full-time', 'Part-time', 'Contract', 'Freelance'].map(t => (
                <label key={t} className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="type" 
                    checked={type === t}
                    onChange={() => {
                      setType(t);
                      applyFilters({ type: t });
                    }}
                    className="w-5 h-5 border-brand-navy/20 text-brand-cyan focus:ring-brand-cyan/20" 
                  />
                  <span className="text-brand-navy/70 text-sm font-medium">{t}</span>
                </label>
              ))}
              {type && (
                <button onClick={() => { setType(''); applyFilters({ type: '' }); }} className="text-xs text-brand-cyan hover:underline mt-2">Clear</button>
              )}
            </div>
          </div>
          <div>
            <h3 className="font-bold text-brand-navy mb-4">Role</h3>
            <div className="space-y-3">
              {['Chatter', 'Virtual Assistant', 'Video Editor', 'Customer Support', 'Social Media Manager'].map(r => (
                <label key={r} className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="role" 
                    checked={role === r}
                    onChange={() => {
                      setRole(r);
                      applyFilters({ role: r });
                    }}
                    className="w-5 h-5 border-brand-navy/20 text-brand-cyan focus:ring-brand-cyan/20" 
                  />
                  <span className="text-brand-navy/70 text-sm font-medium">{r}</span>
                </label>
              ))}
              {role && (
                <button onClick={() => { setRole(''); applyFilters({ role: '' }); }} className="text-xs text-brand-cyan hover:underline mt-2">Clear</button>
              )}
            </div>
          </div>
          <div>
            <h3 className="font-bold text-brand-navy mb-4">Timezone</h3>
            <div className="space-y-3">
              {['EST', 'PST', 'GMT', 'Flexible'].map(tz => (
                <label key={tz} className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="timezone" 
                    checked={timezone === tz}
                    onChange={() => {
                      setTimezone(tz);
                      applyFilters({ timezone: tz });
                    }}
                    className="w-5 h-5 border-brand-navy/20 text-brand-cyan focus:ring-brand-cyan/20" 
                  />
                  <span className="text-brand-navy/70 text-sm font-medium">{tz}</span>
                </label>
              ))}
              {timezone && (
                <button onClick={() => { setTimezone(''); applyFilters({ timezone: '' }); }} className="text-xs text-brand-cyan hover:underline mt-2">Clear</button>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-brand-navy">{initialJobs.length} Jobs Found</h2>
          </div>

          {initialJobs.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-brand-navy/10 shadow-sm">
              <Briefcase className="w-12 h-12 text-brand-navy/20 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-brand-navy mb-2">No jobs found</h3>
              <p className="text-brand-navy/60">Try clearing some filters.</p>
            </div>
          ) : (
            initialJobs.map(job => (
              <div key={job.id} className="bg-white p-6 rounded-2xl border border-brand-navy/10 shadow-sm hover:shadow-md transition-shadow group flex flex-col sm:flex-row gap-6">
                <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center shrink-0 border border-brand-navy/5">
                  <Briefcase className="w-8 h-8 text-brand-navy/40" />
                </div>
                
                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
                    <div>
                      <Link href={`/jobs/${job.id}`}>
                        <h3 className="text-xl font-bold text-brand-navy group-hover:text-brand-cyan transition-colors mb-1">{job.title}</h3>
                      </Link>
                      <p className="text-brand-navy/60 font-medium">{job.employer.name || "Verified Agency"}</p>
                    </div>
                    <Link href={`/jobs/${job.id}`}>
                      <button className="bg-brand-navy/5 text-brand-navy hover:bg-brand-cyan hover:text-brand-navy px-6 py-2 rounded-xl font-semibold transition-colors text-sm w-full sm:w-auto">
                        View Details
                      </button>
                    </Link>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-sm text-brand-navy/70">
                    <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4"/> {job.region || 'Global'} ({job.timezone})</span>
                    <span className="flex items-center gap-1.5"><DollarSign className="w-4 h-4"/> {job.salary}</span>
                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4"/> {job.employmentType} {job.shift ? `· ${job.shift}` : ''}</span>
                  </div>
                  {job.skills && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {job.skills.split(',').map((skill: string, idx: number) => (
                        <span key={idx} className="px-2 py-1 bg-brand-navy/5 text-brand-navy/70 text-xs rounded-md">
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
