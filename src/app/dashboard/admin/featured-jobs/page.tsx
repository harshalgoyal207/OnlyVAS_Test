"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Loader2, Zap, XCircle } from "lucide-react";
import { toast } from "sonner";

export default function AdminFeaturedJobsPage() {
  const [featuredJobs, setFeaturedJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFeaturedJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/featured-jobs");
      if (res.ok) {
        const data = await res.json();
        setFeaturedJobs(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeaturedJobs();
  }, []);

  const handleUnfeature = async (id: string) => {
    if (!confirm("Are you sure you want to manually unfeature this job?")) return;
    
    try {
      const res = await fetch(`/api/admin/featured-jobs/${id}/unfeature`, {
        method: "POST"
      });
      if (res.ok) {
        toast.success("Job unfeatured successfully");
        fetchFeaturedJobs();
      } else {
        toast.error("Failed to unfeature job");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  if (loading) {
    return <div className="p-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-brand-cyan" /></div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-brand-navy flex items-center gap-2">
            <Zap className="w-8 h-8 text-amber-500" /> Featured Jobs Management
          </h1>
          <p className="text-brand-navy/60 mt-1">Monitor and manage actively featured job postings.</p>
        </div>
      </div>

      <Card className="border-brand-navy/10 shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-brand-navy">
              <thead className="bg-slate-50 border-b border-brand-navy/5 text-brand-navy/60 uppercase text-xs font-bold">
                <tr>
                  <th className="px-6 py-4">Job Title</th>
                  <th className="px-6 py-4">Agency</th>
                  <th className="px-6 py-4">Tier / Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Expires</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-navy/5">
                {featuredJobs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-brand-navy/50">
                      No featured jobs found.
                    </td>
                  </tr>
                ) : (
                  featuredJobs.map((fj) => (
                    <tr key={fj.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold">{fj.job?.title || "Deleted Job"}</td>
                      <td className="px-6 py-4">{fj.agency?.name || "Unknown Agency"}</td>
                      <td className="px-6 py-4">
                        <span className="font-semibold">{fj.tier}</span> <br/>
                        <span className="text-brand-navy/60">${fj.paymentAmount}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                          fj.active ? 'bg-green-100 text-green-700' : 
                          fj.paymentStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {fj.active ? 'ACTIVE' : fj.paymentStatus === 'PENDING' ? 'PENDING' : 'INACTIVE'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-brand-navy/70">
                        {fj.endAt ? new Date(fj.endAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {fj.active && (
                          <button 
                            onClick={() => handleUnfeature(fj.id)}
                            className="text-red-500 hover:text-red-700 font-semibold text-sm flex items-center justify-end gap-1 w-full"
                          >
                            <XCircle className="w-4 h-4" /> Unfeature
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
