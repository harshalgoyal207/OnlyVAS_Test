import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { ShieldAlert, CheckCircle } from "lucide-react";
import { ReportActionsMenu } from "./report-actions-menu";

export default async function AdminReportsPage() {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/dashboard");

  const reports = await db.report.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      reporter: {
        select: { name: true, email: true, role: true }
      },
      reported: {
        select: { name: true, email: true, role: true }
      }
    }
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-brand-navy">Reports & Disputes</h1>
          <p className="text-brand-navy/60 mt-1">Review and resolve user reports and disputes.</p>
        </div>
      </div>

      <div className="bg-white border border-brand-navy/10 rounded-2xl shadow-sm overflow-hidden">
        {reports.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-brand-navy/40" />
            </div>
            <h3 className="text-lg font-bold text-brand-navy mb-2">All clear</h3>
            <p className="text-brand-navy/60 max-w-sm">There are no reports or disputes requiring moderation.</p>
          </div>
        ) : (
          <div className="divide-y divide-brand-navy/5">
            {reports.map((r) => (
              <div key={r.id} className="p-6 hover:bg-slate-50 transition-colors">
                <div className="flex flex-col sm:flex-row justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                        r.status === 'OPEN' ? 'bg-amber-100 text-amber-700' :
                        r.status === 'RESOLVED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {r.status}
                      </span>
                      <span className="text-sm font-bold text-brand-navy">Reason: {r.reason}</span>
                      <span className="text-xs text-brand-navy/40">{r.createdAt.toLocaleDateString()}</span>
                    </div>
                    
                    <p className="text-sm text-brand-navy/70 mb-4 bg-slate-100 p-3 rounded-lg border border-brand-navy/5">
                      "{r.description}"
                    </p>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="border border-brand-navy/10 rounded-lg p-3">
                        <div className="text-xs font-bold text-brand-navy/40 uppercase tracking-wider mb-1">Reporter</div>
                        <div className="font-bold text-brand-navy">{r.reporter.name}</div>
                        <div className="text-brand-navy/60">{r.reporter.email}</div>
                      </div>
                      <div className="border border-brand-navy/10 rounded-lg p-3 bg-red-50/50">
                        <div className="text-xs font-bold text-brand-navy/40 uppercase tracking-wider mb-1">Reported User</div>
                        <div className="font-bold text-brand-navy">{r.reported.name}</div>
                        <div className="text-brand-navy/60">{r.reported.email}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="sm:w-48 shrink-0 flex flex-col justify-start">
                    <ReportActionsMenu reportId={r.id} currentStatus={r.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
