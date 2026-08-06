"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Users, Briefcase, FileText, CheckCircle, ShieldAlert, Activity, CreditCard, LayoutDashboard, Loader2 } from "lucide-react";

export default function AdminDashboard() {
  const { data: session } = useSession();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch("/api/dashboard/admin");
      if (res.ok) {
        setData(await res.json());
      } else if (res.status === 403) {
        window.location.href = "/"; // redirect unauthorized
      }
    } catch (e) {
      console.error("Error fetching admin dashboard data", e);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserSuspension = async (userId: string, currentStatus: string) => {
    try {
      const action = currentStatus === 'SUSPENDED' ? 'unsuspend' : 'suspend';
      if (!confirm(`Are you sure you want to ${action} this user?`)) return;

      const res = await fetch(`/api/admin/users/${userId}/${action}`, { method: 'PATCH' });
      if (res.ok) {
        setData((prev: any) => ({
          ...prev,
          users: prev.users.map((u: any) => 
            u.id === userId ? { ...u, status: currentStatus === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED' } : u
          )
        }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    try {
      if (!confirm(`Are you sure you want to delete this job?`)) return;

      const res = await fetch(`/api/admin/jobs/${jobId}`, { method: 'DELETE' });
      if (res.ok) {
        setData((prev: any) => ({
          ...prev,
          jobs: prev.jobs.filter((j: any) => j.id !== jobId)
        }));
      }
    } catch (e) {
      console.error(e);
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
          <h1 className="text-3xl font-bold text-brand-navy mb-1 flex items-center gap-3">
            <LayoutDashboard className="w-8 h-8 text-brand-cyan" />
            Admin Command Center
          </h1>
          <p className="text-brand-navy/60">Platform-wide overview and moderation tools.</p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-brand-navy/60 mb-1">Total Users</p>
            <p className="text-3xl font-bold text-brand-navy">{data.metrics?.totalUsers?.toLocaleString() || 0}</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-brand-navy/60 mb-1">Total Jobs</p>
            <p className="text-3xl font-bold text-brand-navy">{data.metrics?.totalJobs?.toLocaleString() || 0}</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-brand-cyan/10 flex items-center justify-center text-brand-cyan shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-brand-navy/60 mb-1">Applications</p>
            <p className="text-3xl font-bold text-brand-navy">{data.metrics?.totalApplications?.toLocaleString() || 0}</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500 shrink-0">
            <FileText className="w-6 h-6" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-brand-navy/60 mb-1">Total Hires</p>
            <p className="text-3xl font-bold text-brand-navy">{data.metrics?.totalHires?.toLocaleString() || 0}</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 shrink-0">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Recent Users */}
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-black/5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2">
                <Users className="w-5 h-5 text-brand-cyan" /> 
                Recent Users
              </h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-black/5 text-xs uppercase font-bold text-brand-navy/50">
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {data.users?.map((user: any) => (
                    <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-medium text-brand-navy">{user.name || 'Unnamed'}</td>
                      <td className="p-4 text-sm text-brand-navy/70">{user.email}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${
                          user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                          user.role === 'EMPLOYER' ? 'bg-blue-100 text-blue-700' : 'bg-brand-cyan/10 text-brand-cyan'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => toggleUserSuspension(user.id, user.status)}
                          className={`${user.status === 'SUSPENDED' ? 'text-green-600 hover:bg-green-50' : 'text-red-500 hover:bg-red-50'} px-3 py-1 rounded-lg text-xs font-bold transition-colors`}
                        >
                          {user.status === 'SUSPENDED' ? 'Unsuspend' : 'Suspend'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Recent Jobs */}
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-black/5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-blue-500" /> 
                Global Job Feed
              </h2>
            </div>
            
            <div className="divide-y divide-black/5">
              {!data.jobs?.length ? (
                <div className="p-12 text-center text-brand-navy/40 font-medium text-sm">
                  No jobs found.
                </div>
              ) : (
                data.jobs.map((job: any) => (
                  <div key={job.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                    <div>
                      <h4 className="font-bold text-brand-navy">{job.title}</h4>
                      <p className="text-xs text-brand-navy/60 mt-1">Posted by: {job.employer?.name || job.employer?.email}</p>
                    </div>
                    <button 
                      onClick={() => handleDeleteJob(job.id)}
                      className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 rounded-lg"
                      title="Delete Job"
                    >
                      <ShieldAlert className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

        </div>

        {/* Right Column */}
        <div className="space-y-8">
          
          {/* Pending Verifications Placeholder */}
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
            <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2 mb-6">
              <CheckCircle className="w-5 h-5 text-green-500" /> 
              Verification Queue
            </h2>
            {!data.pendingVerifications?.length ? (
              <div className="text-center p-6 bg-slate-50 rounded-xl border border-dashed border-black/10">
                <p className="text-sm font-medium text-brand-navy/40">Queue is empty</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Real data would map here */}
              </div>
            )}
          </section>

          {/* Reports & Disputes Placeholder */}
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
            <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2 mb-6">
              <ShieldAlert className="w-5 h-5 text-red-500" /> 
              Active Reports
            </h2>
            {!data.reports?.length ? (
              <div className="text-center p-6 bg-slate-50 rounded-xl border border-dashed border-black/10">
                <p className="text-sm font-medium text-brand-navy/40">No active reports</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Real data would map here */}
              </div>
            )}
          </section>
          
          {/* Feature Flags */}
          <section className="bg-brand-navy rounded-2xl border border-black/5 shadow-sm p-6 text-white">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-6">
              <Activity className="w-5 h-5 text-brand-cyan" /> 
              Feature Flags
            </h2>
            {!data.featureFlags?.length ? (
              <div className="text-center p-6 bg-white/5 rounded-xl border border-dashed border-white/20">
                <p className="text-sm font-medium text-white/50">No flags configured</p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.featureFlags.map((flag: any) => (
                  <div key={flag.id} className="flex items-center justify-between bg-white/10 p-3 rounded-lg">
                    <span className="text-sm font-medium font-mono">{flag.key}</span>
                    <div className={`w-8 h-4 rounded-full ${flag.isActive ? 'bg-brand-cyan' : 'bg-white/20'} relative`}>
                      <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${flag.isActive ? 'right-0.5' : 'left-0.5'}`}></div>
                    </div>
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
