import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { ShieldCheck, UserX, UserCheck, Download } from "lucide-react";
import { suspendUser, exportUsersCsv } from "@/actions/admin";
import { CsvExportButton } from "./csv-export-button";
import { UserActionsMenu } from "./user-actions-menu";

export default async function AdminUsersPage() {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/dashboard");

  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      workerProfile: true,
      verification: true,
    }
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-brand-navy">Users Management</h1>
          <p className="text-brand-navy/60 mt-1">Manage all workers and agencies on the platform.</p>
        </div>
        <CsvExportButton />
      </div>

      <div className="bg-white border border-brand-navy/10 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-brand-navy/10 bg-slate-50/50">
                <th className="px-6 py-4 text-sm font-bold text-brand-navy/60">User</th>
                <th className="px-6 py-4 text-sm font-bold text-brand-navy/60">Role</th>
                <th className="px-6 py-4 text-sm font-bold text-brand-navy/60">Joined</th>
                <th className="px-6 py-4 text-sm font-bold text-brand-navy/60 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-navy/5">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-brand-navy/5 rounded-full flex items-center justify-center font-bold text-brand-navy text-sm">
                        {(u.name || "U").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-brand-navy flex items-center gap-2">
                          {u.name || "Unnamed"}
                          {u.verification?.status === "VERIFIED" && <ShieldCheck className="w-4 h-4 text-green-500" />}
                        </div>
                        <div className="text-xs text-brand-navy/60">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                      u.role === 'WORKER' ? 'bg-blue-100 text-blue-700' : 
                      u.role === 'EMPLOYER' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-brand-navy/70">
                    {u.createdAt.toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <UserActionsMenu userId={u.id} currentRole={u.role} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
