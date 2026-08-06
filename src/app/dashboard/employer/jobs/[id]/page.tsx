import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { ArrowLeft, Edit, Users, LayoutDashboard, Zap } from "lucide-react";
import { FeatureJobClientBtn } from "./FeatureJobClientBtn";

export default async function EmployerJobOverviewPage({ params }: { params: { id: string } }) {
  const session = await auth();
  if (session?.user.role !== "EMPLOYER") redirect("/dashboard");

  const job = await prisma.job.findUnique({
    where: { id: params.id },
    include: {
      _count: {
        select: { applications: true }
      },
      featuredJob: {
        where: { active: true }
      }
    }
  });

  if (!job) notFound();

  // Note: in a real app, verify they own the agency this job belongs to.

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <Link href="/dashboard/employer/jobs" className="text-brand-navy/60 hover:text-brand-navy inline-flex items-center gap-2 font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Jobs
      </Link>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-brand-navy flex items-center gap-3">
            {job.title}
            {job.featuredJob && (
              <span className="bg-amber-100 text-amber-700 text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider flex items-center gap-1 border border-amber-200 shadow-sm">
                <Zap className="w-3 h-3" /> Featured
              </span>
            )}
          </h1>
          <p className="text-brand-navy/60 mt-1">Status: <strong className="text-brand-navy">{job.status}</strong></p>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/employer/jobs/${job.id}/board`}>
            <button className="flex items-center gap-2 bg-white border border-brand-navy/20 text-brand-navy px-4 py-2 rounded-lg font-semibold hover:bg-slate-50 transition-colors shadow-sm">
              <LayoutDashboard className="w-4 h-4" /> Kanban Board
            </button>
          </Link>
          <Link href={`/dashboard/employer/jobs/${job.id}/applicants`}>
            <button className="flex items-center gap-2 bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 px-4 py-2 rounded-lg font-semibold hover:bg-brand-cyan hover:text-brand-navy transition-colors shadow-sm">
              <Users className="w-4 h-4" /> View Applicants ({job._count.applications})
            </button>
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-xl p-6 border border-brand-navy/10 shadow-sm">
            <h2 className="text-xl font-bold text-brand-navy mb-4">Job Details</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-brand-navy/60 font-medium">Role</p>
                <p className="font-bold text-brand-navy">{job.role}</p>
              </div>
              <div>
                <p className="text-brand-navy/60 font-medium">Type</p>
                <p className="font-bold text-brand-navy">{job.employmentType}</p>
              </div>
              <div>
                <p className="text-brand-navy/60 font-medium">Salary</p>
                <p className="font-bold text-brand-navy">{job.salary}</p>
              </div>
              <div>
                <p className="text-brand-navy/60 font-medium">Timezone</p>
                <p className="font-bold text-brand-navy">{job.timezone}</p>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-brand-navy/10">
              <p className="text-brand-navy/60 font-medium mb-2">Description</p>
              <p className="text-brand-navy whitespace-pre-wrap">{job.description}</p>
            </div>
          </div>
        </div>

        <div>
          {!job.featuredJob ? (
            <div className="bg-gradient-to-br from-indigo-900 to-brand-navy rounded-xl p-6 text-white shadow-xl relative overflow-hidden border border-indigo-500/30">
              <div className="absolute -top-12 -right-12 w-40 h-40 bg-brand-cyan/20 rounded-full blur-3xl pointer-events-none" />
              <Zap className="w-8 h-8 text-brand-cyan mb-4 drop-shadow-md" />
              <h2 className="text-xl font-bold mb-2">Boost your reach</h2>
              <p className="text-sm text-indigo-100 mb-6">
                Feature this job to push it to the top of the board. Featured jobs get up to 5x more applications from top-tier talent.
              </p>
              <FeatureJobClientBtn jobId={job.id} />
            </div>
          ) : (
            <div className="bg-amber-50 rounded-xl p-6 border border-amber-200 shadow-sm">
              <h2 className="text-xl font-bold text-amber-900 mb-2 flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-600" /> Actively Featured
              </h2>
              <p className="text-sm text-amber-800 mb-4">
                This job is currently boosted to the top of the Job Board.
              </p>
              <div className="space-y-2 text-sm text-amber-700">
                <p className="flex justify-between">
                  <span className="font-medium">Started:</span>
                  <span>{job.featuredJob.startAt?.toLocaleDateString()}</span>
                </p>
                <p className="flex justify-between">
                  <span className="font-medium">Expires:</span>
                  <span>{job.featuredJob.endAt?.toLocaleDateString()}</span>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
