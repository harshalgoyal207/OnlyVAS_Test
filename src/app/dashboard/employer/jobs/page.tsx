import { getEmployerJobs } from "@/actions/jobs";
import Link from "next/link";
import { Plus, Briefcase, Users, MoreVertical } from "lucide-react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function EmployerJobsPage() {
  const session = await auth();
  if (session?.user.role !== "EMPLOYER") redirect("/dashboard");

  const jobs = await getEmployerJobs();

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-brand-navy">Manage Jobs</h1>
          <p className="text-brand-navy/60 mt-1">Create and manage your agency's job postings.</p>
        </div>
        <Link href="/dashboard/employer/jobs/new">
          <button className="flex items-center gap-2 bg-brand-navy text-white px-5 py-3 rounded-xl font-semibold hover:bg-brand-navy/90 transition-colors shadow-sm">
            <Plus className="w-5 h-5" />
            Post a Job
          </button>
        </Link>
      </div>

      <div className="bg-white border border-brand-navy/10 rounded-2xl shadow-sm overflow-hidden">
        {jobs.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-brand-cyan/10 rounded-full flex items-center justify-center mb-4">
              <Briefcase className="w-8 h-8 text-brand-cyan" />
            </div>
            <h3 className="text-xl font-bold text-brand-navy mb-2">No jobs posted yet</h3>
            <p className="text-brand-navy/60 mb-6 max-w-sm">Create your first job listing to start receiving applications from verified talent.</p>
            <Link href="/dashboard/employer/jobs/new">
              <button className="bg-brand-cyan text-brand-navy px-6 py-2 rounded-lg font-bold hover:bg-brand-cyan/90 transition-colors">
                Create Job
              </button>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-brand-navy/5">
            {jobs.map(job => (
              <div key={job.id} className="p-6 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center hover:bg-slate-50 transition-colors group">
                <div>
                  <h3 className="text-lg font-bold text-brand-navy mb-1">
                    <Link href={`/dashboard/employer/jobs/${job.id}`} className="hover:text-brand-cyan transition-colors">
                      {job.title}
                    </Link>
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-brand-navy/60">
                    <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4"/> {job.employmentType}</span>
                    <span>•</span>
                    <span>{job.salary}</span>
                    <span>•</span>
                    <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-semibold">{job.status}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 w-full sm:w-auto mt-4 sm:mt-0 pt-4 sm:pt-0 border-t border-brand-navy/10 sm:border-t-0">
                  <div className="text-center px-4 border-r border-brand-navy/10">
                    <div className="text-2xl font-bold text-brand-navy">{job._count.applications}</div>
                    <div className="text-xs font-medium text-brand-navy/50 uppercase tracking-wider">Applicants</div>
                  </div>
                  
                  <Link href={`/dashboard/employer/jobs/${job.id}/applicants`}>
                    <button className="flex items-center gap-2 bg-brand-cyan/10 text-brand-cyan hover:bg-brand-cyan hover:text-brand-navy px-4 py-2 rounded-lg font-semibold transition-colors">
                      <Users className="w-4 h-4" /> View
                    </button>
                  </Link>
                  <button className="text-brand-navy/40 hover:text-brand-navy p-2 rounded-lg hover:bg-brand-navy/5 transition-colors">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
