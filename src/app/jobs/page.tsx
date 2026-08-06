"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, MapPin, Clock, DollarSign, Filter, Briefcase, BadgeCheck, Loader2 } from "lucide-react";
import Link from "next/link";
import debounce from "lodash/debounce";

export default function JobBoardPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  
  const [filters, setFilters] = useState({
    keyword: "",
    role: "",
    experienceLevel: "",
    timezone: "",
    employmentType: "",
    agencyVerified: false
  });

  const fetchJobs = async (currentFilters: any, page: number = 1) => {
    setIsLoading(true);
    const params = new URLSearchParams();
    params.append("page", page.toString());
    
    if (currentFilters.keyword) params.append("keyword", currentFilters.keyword);
    if (currentFilters.role) params.append("role", currentFilters.role);
    if (currentFilters.experienceLevel) params.append("experienceLevel", currentFilters.experienceLevel);
    if (currentFilters.timezone) params.append("timezone", currentFilters.timezone);
    if (currentFilters.employmentType) params.append("employmentType", currentFilters.employmentType);
    if (currentFilters.agencyVerified) params.append("agencyVerified", "true");

    try {
      const res = await fetch(`/api/jobs?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setJobs(data.data);
        setPagination({
          page: data.pagination.page,
          totalPages: data.pagination.totalPages || 1
        });
      }
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    }
    setIsLoading(false);
  };

  // Debounce the fetch so we don't spam the API on every keystroke
  const debouncedFetch = useCallback(
    debounce((f, p) => fetchJobs(f, p), 500),
    []
  );

  useEffect(() => {
    debouncedFetch(filters, 1);
  }, [filters, debouncedFetch]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFilters(prev => ({ ...prev, [name]: val }));
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchJobs(filters, newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-brand-navy py-16 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">Find Your Next Remote Role</h1>
          
          <div className="max-w-2xl mx-auto bg-white rounded-2xl p-2 flex items-center shadow-lg">
            <Search className="w-6 h-6 text-brand-navy/50 ml-3" />
            <input 
              type="text" 
              name="keyword"
              value={filters.keyword}
              onChange={handleFilterChange}
              placeholder="Search by job title, skill, or keyword..." 
              className="w-full bg-transparent px-4 py-3 text-brand-navy focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 flex flex-col lg:flex-row gap-8">
        
        {/* Filter Sidebar */}
        <div className="w-full lg:w-72 flex-shrink-0 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-brand-navy/10 shadow-sm sticky top-24">
            <h2 className="font-bold text-brand-navy text-lg flex items-center gap-2 mb-6">
              <Filter className="w-5 h-5"/> Filters
            </h2>
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-2">Category</label>
                <select name="role" value={filters.role} onChange={handleFilterChange} className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-cyan">
                  <option value="">All Categories</option>
                  <option value="Video Editing">Video Editing</option>
                  <option value="Design">Design</option>
                  <option value="Development">Development</option>
                  <option value="Marketing">Marketing</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-brand-navy mb-2">Experience Level</label>
                <select name="experienceLevel" value={filters.experienceLevel} onChange={handleFilterChange} className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-cyan">
                  <option value="">Any Level</option>
                  <option value="JUNIOR">Junior</option>
                  <option value="MID">Mid-Level</option>
                  <option value="SENIOR">Senior</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-brand-navy mb-2">Employment Type</label>
                <select name="employmentType" value={filters.employmentType} onChange={handleFilterChange} className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-cyan">
                  <option value="">Any Type</option>
                  <option value="FULL_TIME">Full Time</option>
                  <option value="PART_TIME">Part Time</option>
                  <option value="CONTRACT">Contract</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-2">Timezone</label>
                <input type="text" name="timezone" value={filters.timezone} onChange={handleFilterChange} placeholder="e.g. EST" className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-cyan" />
              </div>

              <div className="pt-4 border-t border-brand-navy/10">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center">
                    <input type="checkbox" name="agencyVerified" checked={filters.agencyVerified} onChange={handleFilterChange} className="peer sr-only" />
                    <div className="w-5 h-5 border-2 border-brand-navy/20 rounded-md peer-checked:bg-brand-cyan peer-checked:border-brand-cyan transition-all"></div>
                    <BadgeCheck className="w-3.5 h-3.5 text-white absolute opacity-0 peer-checked:opacity-100 transition-opacity" />
                  </div>
                  <span className="text-sm font-bold text-brand-navy group-hover:text-brand-cyan transition-colors">Verified Agencies Only</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Job Listings */}
        <div className="flex-1 space-y-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-brand-navy">Latest Opportunities</h2>
            <div className="text-sm text-brand-navy/60">
              {isLoading ? 'Loading...' : `Showing results`}
            </div>
          </div>

          {isLoading && jobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-brand-navy/40">
              <Loader2 className="w-10 h-10 animate-spin mb-4" />
              <p>Searching for jobs...</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-brand-navy/10 shadow-sm flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-brand-navy/40" />
              </div>
              <h3 className="text-xl font-bold text-brand-navy mb-2">No jobs found</h3>
              <p className="text-brand-navy/60 max-w-md mx-auto">We couldn't find any positions matching your current filters. Try adjusting your search criteria or clear some filters.</p>
              <button onClick={() => setFilters({keyword:'', role:'', experienceLevel:'', timezone:'', employmentType:'', agencyVerified:false})} className="mt-6 text-brand-cyan font-bold hover:underline">Clear all filters</button>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <Link href={`/jobs/${job.id}`} key={job.id} className={`block rounded-2xl p-6 border shadow-sm transition-all group ${job.featuredJob ? 'bg-amber-50/50 border-amber-200 hover:shadow-md hover:border-amber-400' : 'bg-white border-brand-navy/10 hover:shadow-md hover:border-brand-cyan/30'}`}>
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-brand-navy group-hover:text-brand-cyan transition-colors">{job.title}</h3>
                        {job.featuredJob && (
                          <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 border border-amber-200">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                            Featured
                          </span>
                        )}
                        <span className="bg-brand-navy/5 text-brand-navy/80 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">{job.employmentType.replace('_', ' ')}</span>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-sm text-brand-navy/70 mb-4">
                        <div className="flex items-center gap-1.5 font-medium">
                          <Briefcase className="w-4 h-4 text-brand-navy/40"/>
                          {job.agency?.name || 'Direct Employer'}
                          {job.agency?.verificationStatus === 'VERIFIED' && (
                            <BadgeCheck className="w-4 h-4 text-green-500" title="Verified Agency" />
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-brand-navy/40"/>
                          {job.region || 'Remote'}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-brand-navy/40"/>
                          {job.timezone}
                        </div>
                        <div className="flex items-center gap-1.5 text-brand-cyan font-semibold">
                          <DollarSign className="w-4 h-4 text-brand-cyan/60"/>
                          {job.salaryMin && job.salaryMax ? `$${job.salaryMin} - $${job.salaryMax}` : job.salary}
                        </div>
                      </div>
                      
                      <p className="text-sm text-brand-navy/60 line-clamp-2">
                        {job.description}
                      </p>
                    </div>
                    
                    <div className="md:text-right flex flex-col justify-between items-start md:items-end h-full">
                      <div className="text-xs text-brand-navy/40 font-medium mb-4 md:mb-0">
                        {new Date(job.createdAt).toLocaleDateString()}
                      </div>
                      <span className="inline-flex items-center justify-center bg-brand-cyan/10 text-brand-cyan font-bold px-5 py-2 rounded-xl text-sm group-hover:bg-brand-cyan group-hover:text-white transition-colors">
                        View Details
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 pt-8">
              <button 
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="px-4 py-2 rounded-xl border border-brand-navy/10 text-brand-navy font-medium hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(pageNum => (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`w-10 h-10 rounded-xl font-bold flex items-center justify-center transition-colors ${
                      pagination.page === pageNum 
                        ? 'bg-brand-cyan text-white shadow-sm' 
                        : 'text-brand-navy hover:bg-slate-100'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>

              <button 
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="px-4 py-2 rounded-xl border border-brand-navy/10 text-brand-navy font-medium hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
}
