import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, RefreshCw, Download } from "lucide-react";
import { GenerateCodeButton } from "./generate-code-button";

export default async function AdminReferralsDashboard() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/dashboard");

  // Fetch all staff members (users with tracking codes or role STAFF/ADMIN)
  // For now, we fetch any user who has a tracking code, plus any user with role STAFF
  const staffMembers = await db.user.findMany({
    where: {
      OR: [
        { trackingCode: { not: null } },
        { role: "ADMIN" } // If you have a STAFF role, add it here
      ]
    },
    include: {
      referrals: true,
      referralClicks: true,
    }
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-brand-navy/60 mb-2">
            <Link href="/dashboard/admin" className="hover:text-brand-cyan transition-colors flex items-center gap-1 text-sm font-medium">
              <ArrowLeft className="w-4 h-4" /> Back to Admin
            </Link>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-brand-navy">Staff Referrals (Admin)</h1>
          <p className="text-brand-navy/60">Overview of all staff referral performance.</p>
        </div>
        
        {/* Placeholder for CSV Export logic */}
        <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-brand-navy font-bold rounded-xl hover:bg-slate-200 transition-colors">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-brand-navy/10 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-brand-navy/60 font-medium">
              <tr>
                <th className="px-6 py-4">Staff Member</th>
                <th className="px-6 py-4">Tracking Link</th>
                <th className="px-6 py-4 text-right">Clicks</th>
                <th className="px-6 py-4 text-right">Signups</th>
                <th className="px-6 py-4 text-right">Conversion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-navy/5">
              {staffMembers.map((staff) => {
                const uniqueIps = new Set(staff.referralClicks.map(c => c.ipAddress).filter(Boolean));
                const uniqueVisitors = uniqueIps.size;
                const signups = staff.referrals.length;
                const conversionRate = uniqueVisitors > 0 ? ((signups / uniqueVisitors) * 100).toFixed(1) : "0.0";
                
                return (
                  <tr key={staff.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 font-medium text-brand-navy">
                      {staff.name} <br/>
                      <span className="text-xs text-brand-navy/50 font-normal">{staff.email}</span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-brand-cyan">
                      {staff.trackingCode ? `onlyvas.com/r/${staff.trackingCode}` : <GenerateCodeButton userId={staff.id} />}
                    </td>
                    <td className="px-6 py-4 text-right font-medium">{staff.referralClicks.length}</td>
                    <td className="px-6 py-4 text-right font-medium text-green-600">{signups}</td>
                    <td className="px-6 py-4 text-right font-medium">{conversionRate}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
