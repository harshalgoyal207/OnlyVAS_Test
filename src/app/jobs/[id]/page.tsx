"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, Building, MapPin, Clock, DollarSign, BadgeCheck, CheckCircle2, AlertCircle, Briefcase, Calendar } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function JobDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  
  const [job, setJob] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [applyState, setApplyState] = useState<'idle' | 'applied' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await fetch(`/api/jobs/${id}`);
        if (res.ok) {
          const data = await res.json();
          setJob(data);
          // In a real app we might also fetch if the user has applied by calling an endpoint like /api/jobs/${id}/application-status
          // For now, if the API returns 409 later, we catch it
        } else {
          router.push("/jobs");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchJob();
  }, [id, router]);

  const handleApply = async () => {
    if (status === 'unauthenticated') {
      router.push(`/login?callbackUrl=/jobs/${id}`);
      return;
    }
    
    if (session?.user?.role !== 'WORKER') {
      setErrorMessage("Only worker accounts can apply for jobs.");
      setApplyState('error');
      return;
    }

    setIsApplying(true);
    setApplyState('idle');
    setErrorMessage("");

    try {
      const res = await fetch(`/api/jobs/${id}/apply`, {
        method: "POST",
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setApplyState('applied');
      } else {
        setErrorMessage(data.error || "Failed to apply");
        setApplyState(res.status === 409 ? 'applied' : 'error'); // If 409, they already applied
        if (res.status === 409) setErrorMessage("You have already applied for this job.");
      }
    } catch (err) {
      setErrorMessage("Network error occurred.");
      setApplyState('error');
    } finally {
      setIsApplying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-brand-cyan" />
      </div>
    );
  }

  if (!job) return null;

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 space-y-8">
        
        {/* Breadcrumb */}
        <div className="flex items-center text-sm font-medium text-brand-navy/60">
          <Link href="/jobs" className="hover:text-brand-cyan transition-colors">Jobs</Link>
          <span className="mx-2">/</span>
          <span>{job.title}</span>
        </div>

        {/* Header Card */}
        <div className="bg-white rounded-3xl p-8 md:p-10 border border-brand-navy/10 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-cyan to-blue-500"></div>
          
          <div className="flex flex-col md:flex-row gap-8 justify-between items-start">
            <div className="flex-1">
              <span className="inline-block bg-brand-navy/5 text-brand-navy text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4">
                {job.employmentType.replace('_', ' ')}
              </span>
              <h1 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">{job.title}</h1>
              
              <div className="flex flex-wrap items-center gap-4 text-brand-navy/70 font-medium">
                <div className="flex items-center gap-2">
                  <Building className="w-5 h-5 text-brand-navy/40"/>
                  <span className="text-brand-navy">{job.agency?.name || 'Direct Employer'}</span>
                  {job.agency?.verificationStatus === 'VERIFIED' && (
                    <BadgeCheck className="w-5 h-5 text-green-500" title="Verified Agency" />
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-brand-navy/40"/>
                  {job.region || 'Remote'}
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-brand-navy/40"/>
                  {job.timezone}
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-brand-cyan"/>
                  <span className="text-brand-cyan font-bold text-lg">
                    {job.salaryMin && job.salaryMax ? `$${job.salaryMin} - $${job.salaryMax}` : job.salary}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="w-full md:w-auto flex flex-col gap-3 shrink-0">
              {applyState === 'applied' || errorMessage === "You have already applied to this job." ? (
                <div className="bg-green-50 border border-green-200 text-green-700 font-bold px-8 py-4 rounded-2xl flex items-center justify-center gap-2 w-full">
                  <CheckCircle2 className="w-5 h-5"/>
                  Already Applied
                </div>
              ) : (
                <button 
                  onClick={handleApply}
                  disabled={isApplying || job.status !== 'PUBLISHED'}
                  className="bg-brand-cyan text-white font-bold px-10 py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-brand-cyan/90 transition-colors shadow-lg shadow-brand-cyan/20 disabled:opacity-50 disabled:cursor-not-allowed w-full text-lg"
                >
                  {isApplying ? <Loader2 className="w-6 h-6 animate-spin"/> : 'Quick Apply'}
                </button>
              )}
              
              {applyState === 'error' && errorMessage && errorMessage !== "You have already applied to this job." && (
                <div className="text-red-500 text-sm font-semibold flex items-center gap-1.5 justify-center mt-2">
                  <AlertCircle className="w-4 h-4"/> {errorMessage}
                </div>
              )}
              
              <div className="text-center text-xs text-brand-navy/50 font-medium mt-2 flex items-center justify-center gap-1">
                <Calendar className="w-3.5 h-3.5"/>
                Posted {new Date(job.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-3xl p-8 border border-brand-navy/10 shadow-sm">
              <h2 className="text-2xl font-bold text-brand-navy mb-6">Job Description</h2>
              <div className="prose prose-slate max-w-none text-brand-navy/80 whitespace-pre-wrap">
                {job.description}
              </div>
            </div>
          </div>
          
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-brand-navy/10 shadow-sm">
              <h3 className="font-bold text-brand-navy mb-4 text-lg">Job Overview</h3>
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-brand-navy/50 font-bold uppercase tracking-wider mb-1">Role</div>
                  <div className="font-medium text-brand-navy">{job.role}</div>
                </div>
                <div>
                  <div className="text-xs text-brand-navy/50 font-bold uppercase tracking-wider mb-1">Experience Level</div>
                  <div className="font-medium text-brand-navy capitalize">{job.experienceLevel?.toLowerCase() || 'Not specified'}</div>
                </div>
                <div>
                  <div className="text-xs text-brand-navy/50 font-bold uppercase tracking-wider mb-1">Required Language</div>
                  <div className="font-medium text-brand-navy">{job.language || 'Not specified'}</div>
                </div>
                {job.skills && (
                  <div>
                    <div className="text-xs text-brand-navy/50 font-bold uppercase tracking-wider mb-2">Skills</div>
                    <div className="flex flex-wrap gap-2">
                      {job.skills.split(',').map((s: string, i: number) => (
                        <span key={i} className="bg-slate-100 text-brand-navy/70 text-xs px-2.5 py-1 rounded-lg font-medium">
                          {s.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {job.agency && (
              <div className="bg-brand-navy rounded-3xl p-6 shadow-sm text-white">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                    <Briefcase className="w-6 h-6 text-brand-cyan" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-tight">{job.agency.name}</h3>
                    {job.agency.website && (
                      <a href={job.agency.website} target="_blank" rel="noreferrer" className="text-brand-cyan text-sm hover:underline">Visit Website</a>
                    )}
                  </div>
                </div>
                <p className="text-white/70 text-sm">
                  {job.agency.description || "No description provided by this agency."}
                </p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
