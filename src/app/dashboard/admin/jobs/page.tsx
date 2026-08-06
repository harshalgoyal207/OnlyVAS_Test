import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { Briefcase, Trash2 } from "lucide-react";
import { JobActionsMenu } from "./job-actions-menu";

export default async function AdminJobsPage() {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/dashboard");

  const jobs = await db.job.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      employer: {
        select: { name: true, email: true }
      },
      _count: {
        select: { applications: true }
      }
    }
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-brand-navy">Jobs Moderation</h1>
          <p className="text-brand-navy/60 mt-1">Review and manage all active job postings.</p>
        </div>
      </div>

      <div className="bg-white border border-brand-navy/10 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-brand-navy/10 bg-slate-50/50">
                <th className="px-6 py-4 text-sm font-bold text-brand-navy/60">Job Title</th>
                <th className="px-6 py-4 text-sm font-bold text-brand-navy/60">Employer</th>
                <th className="px-6 py-4 text-sm font-bold text-brand-navy/60">Status</th>
                <th className="px-6 py-4 text-sm font-bold text-brand-navy/60">Apps</th>
                <th className="px-6 py-4 text-sm font-bold text-brand-navy/60">Date Posted</th>
                <th className="px-6 py-4 text-sm font-bold text-brand-navy/60 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-navy/5">
              {jobs.map((j) => (
                <tr key={j.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-brand-navy line-clamp-1">{j.title}</div>
                    <div className="text-xs text-brand-navy/60">{j.role} • {j.employmentType}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-brand-navy">{j.employer.name || "Unknown"}</div>
                    <div className="text-xs text-brand-navy/50">{j.employer.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                      j.status === 'PUBLISHED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {j.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-brand-navy">
                    {j._count.applications}
                  </td>
                  <td className="px-6 py-4 text-sm text-brand-navy/70">
                    {j.createdAt.toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <JobActionsMenu jobId={j.id} />
                  </td>
                </tr>
              ))}
              
              {jobs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-brand-navy/40">
                    <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-20" />
                    No jobs posted yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
