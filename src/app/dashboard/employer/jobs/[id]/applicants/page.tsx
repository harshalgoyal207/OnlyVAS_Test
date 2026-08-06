import { getJobApplicants } from "@/actions/applications";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, UserCircle, FileText, Download } from "lucide-react";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { KanbanBoard } from "./kanban-board";

export default async function JobApplicantsPage({ params }: { params: { id: string } }) {
  const session = await auth();
  if (session?.user.role !== "EMPLOYER") redirect("/dashboard");

  const job = await db.job.findUnique({
    where: { id: params.id },
  });

  if (!job || job.employerId !== session.user.id) {
    notFound();
  }

  const applicants = await getJobApplicants(job.id);

  return (
    <div className="max-w-[1400px] mx-auto h-[calc(100vh-12rem)] flex flex-col">
      <Link href="/dashboard/employer/jobs" className="inline-flex items-center gap-2 text-sm font-medium text-brand-navy/60 hover:text-brand-navy mb-6 transition-colors shrink-0">
        <ArrowLeft className="w-4 h-4" /> Back to Jobs
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-bold text-brand-navy mb-1">Applicant Kanban Board</h1>
          <p className="text-brand-navy/60">Reviewing candidates for <span className="font-semibold text-brand-navy">{job.title}</span></p>
        </div>
        <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-xl border border-brand-navy/10 shadow-sm">
          <div className="text-center px-4 border-r border-brand-navy/10">
            <div className="text-2xl font-bold text-brand-navy">{applicants.length}</div>
            <div className="text-xs font-medium text-brand-navy/50 uppercase tracking-wider">Total</div>
          </div>
          <button className="flex items-center gap-2 text-brand-cyan hover:text-brand-cyan/80 font-semibold px-2 transition-colors text-sm">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden min-h-[400px]">
        {applicants.length === 0 ? (
          <div className="bg-white border border-brand-navy/10 rounded-2xl shadow-sm overflow-hidden h-full">
            <div className="p-12 text-center flex flex-col items-center justify-center h-full">
              <div className="w-16 h-16 bg-brand-cyan/10 rounded-full flex items-center justify-center mb-4">
                <UserCircle className="w-8 h-8 text-brand-cyan" />
              </div>
              <h3 className="text-xl font-bold text-brand-navy mb-2">No applicants yet</h3>
              <p className="text-brand-navy/60 max-w-sm">When workers apply to this job, they will appear here for you to drag and drop through your pipeline.</p>
            </div>
          </div>
        ) : (
          <KanbanBoard initialApplicants={applicants} jobId={job.id} />
        )}
      </div>
    </div>
  );
}
