"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Briefcase, Users, MessageSquare, Building2, Search, Loader2, Star, CreditCard } from "lucide-react";
import { InterviewsWidget } from "@/components/InterviewsWidget";
import { TrialShiftsWidget } from "@/components/TrialShiftsWidget";

export default function EmployerDashboard() {
  const { data: session } = useSession();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch("/api/dashboard/employer");
      if (res.ok) {
        setData(await res.json());
      }
    } catch (e) {
      console.error("Error fetching dashboard data", e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 text-brand-cyan animate-spin" />
      </div>
    );
  }

  if (!data) return <div className="p-8 text-center text-red-500">Failed to load dashboard data.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-brand-navy mb-1">
            {data.agency ? data.agency.name : `Welcome, ${session?.user?.name?.split(' ')[0]}`}
          </h1>
          <p className="text-brand-navy/60">Overview of your hiring activity.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/employer/jobs/new" className="bg-brand-cyan text-white px-5 py-2.5 rounded-xl font-bold hover:bg-brand-cyan/90 transition-colors shadow-sm shadow-brand-cyan/20">
            Post a Job
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-brand-cyan/10 flex items-center justify-center text-brand-cyan shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-brand-navy/60">Active Jobs</p>
            <p className="text-2xl font-bold text-brand-navy">
              {data.jobs?.filter((j: any) => j.status === 'PUBLISHED').length || 0}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500 shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-brand-navy/60">Pending Applicants</p>
            <p className="text-2xl font-bold text-brand-navy">
              {data.recentApplicants?.length || 0}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm flex items-center gap-4 relative overflow-hidden">
          <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-brand-navy/60">Unread Messages</p>
            <p className="text-2xl font-bold text-brand-navy">{data.unreadMessagesCount || 0}</p>
          </div>
          {data.unreadMessagesCount > 0 && (
            <Link href="/dashboard/messages" className="absolute inset-0 z-10 flex items-center justify-end px-4 opacity-0 hover:opacity-100 hover:bg-black/5 transition-all">
              <span className="bg-brand-cyan text-white text-xs font-bold px-3 py-1.5 rounded-full">View</span>
            </Link>
          )}
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-brand-navy/60">Agency Verification</p>
            <p className={`text-sm font-bold mt-1 ${
              data.agency?.verificationStatus === 'VERIFIED' ? 'text-green-600' :
              data.agency?.verificationStatus === 'PENDING' ? 'text-amber-500' : 'text-brand-navy'
            }`}>
              {data.agency?.verificationStatus ? data.agency.verificationStatus.replace('_', ' ') : 'NOT SETUP'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Active Jobs */}
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-black/5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-brand-cyan" /> 
                Recent Jobs
              </h2>
              <Link href="/dashboard/employer/jobs" className="text-sm font-medium text-brand-cyan hover:underline">
                View all
              </Link>
            </div>
            
            <div className="divide-y divide-black/5">
              {!data.jobs?.length ? (
                <div className="p-12 text-center text-brand-navy/40 font-medium text-sm">
                  You haven't posted any jobs yet.
                </div>
              ) : (
                data.jobs.slice(0, 5).map((job: any) => (
                  <div key={job.id} className="p-6 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                    <div>
                      <h4 className="font-bold text-brand-navy group-hover:text-brand-cyan transition-colors">
                        <Link href={`/dashboard/employer/jobs/${job.id}/board`}>{job.title}</Link>
                      </h4>
                      <p className="text-sm text-brand-navy/60 mt-1 flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${job.status === 'PUBLISHED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-brand-navy/60'}`}>
                          {job.status}
                        </span>
                        {job._count?.applications || 0} applications
                      </p>
                    </div>
                    <Link 
                      href={`/dashboard/employer/jobs/${job.id}/board`}
                      className="bg-brand-navy/5 text-brand-navy px-4 py-2 rounded-xl text-sm font-bold hover:bg-brand-navy hover:text-white transition-colors"
                    >
                      Pipeline
                    </Link>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Recent Applicants */}
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-black/5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-500" /> 
                Pending Applicants
              </h2>
            </div>
            
            <div className="divide-y divide-black/5">
              {!data.recentApplicants?.length ? (
                <div className="p-12 text-center text-brand-navy/40 font-medium text-sm">
                  No pending applicants right now.
                </div>
              ) : (
                data.recentApplicants.map((app: any) => (
                  <div key={app.id} className="p-6 hover:bg-slate-50 transition-colors flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {app.worker.image ? (
                        <img src={app.worker.image} className="w-10 h-10 rounded-full object-cover" alt="" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-brand-navy/10 flex items-center justify-center text-brand-navy font-bold">
                          {app.worker.name?.[0]}
                        </div>
                      )}
                      <div>
                        <h4 className="font-bold text-brand-navy">{app.worker.name}</h4>
                        <p className="text-sm text-brand-navy/60">Applied for <span className="font-medium text-brand-navy">{app.job.title}</span></p>
                      </div>
                    </div>
                    <Link 
                      href={`/dashboard/employer/jobs/${app.job.id}/board`}
                      className="text-brand-cyan text-sm font-bold hover:underline"
                    >
                      Review
                    </Link>
                  </div>
                ))
              )}
            </div>
          </section>

        </div>

        {/* Right Column */}
        <div className="space-y-8">
          
          <InterviewsWidget role="EMPLOYER" />
          <TrialShiftsWidget role="EMPLOYER" />

          {/* Search Talent Action */}
          <section className="bg-brand-navy text-white rounded-2xl shadow-sm p-6 relative overflow-hidden">
            <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-brand-cyan/20 rounded-full z-0"></div>
            <div className="relative z-10">
              <h2 className="text-lg font-bold mb-2 flex items-center gap-2">
                <Search className="w-5 h-5 text-brand-cyan" /> Talent Search
              </h2>
              <p className="text-sm text-white/70 mb-6">Proactively find the perfect fit from our verified worker database.</p>
              
              <Link href="/dashboard/employer/workers" className="inline-flex items-center justify-center w-full bg-brand-cyan hover:bg-brand-cyan/90 text-white font-bold py-3 rounded-xl transition-colors">
                Search Workers
              </Link>
            </div>
          </section>

          {/* Billing Placeholder */}
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
            <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2 mb-6">
              <CreditCard className="w-5 h-5 text-green-500" /> 
              Subscription Plan
            </h2>
            {!data.billing ? (
              <div className="text-center p-6 bg-slate-50 rounded-xl border border-dashed border-black/10">
                <p className="text-sm font-medium text-brand-navy mb-2">No Active Plan</p>
                <p className="text-xs text-brand-navy/50">Subscribe to unlock premium features and unlimited job posts.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Real data would map here */}
              </div>
            )}
          </section>
          
          {/* Team Members */}
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
            <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2 mb-6">
              <Building2 className="w-5 h-5 text-amber-500" /> 
              Team Members
            </h2>
            {!data.teamMembers?.length ? (
              <div className="text-center p-6 bg-slate-50 rounded-xl border border-dashed border-black/10">
                <p className="text-sm font-medium text-brand-navy/40">No team members yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.teamMembers.map((member: any) => (
                  <div key={member.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-brand-navy/5 flex items-center justify-center text-xs font-bold text-brand-navy">
                        {member.user.name?.[0]}
                      </div>
                      <span className="text-sm font-medium text-brand-navy truncate max-w-[120px]">{member.user.name}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-1 bg-slate-100 rounded-md text-brand-navy/60">{member.role}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

        </div>

      </div>
    </div>
  );
}
