import { getEarlyAccessWorkers, getEarlyAccessEmployers } from "@/actions/admin";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Users, Building, Download } from "lucide-react";

export default async function AdminDashboard() {
  const session = await auth();

  if (!session || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  const workers = await getEarlyAccessWorkers();
  const employers = await getEarlyAccessEmployers();

  return (
    <div className="flex flex-col min-h-screen pt-36 pb-24 bg-slate-50 relative px-6">
      <div className="max-w-6xl mx-auto w-full z-10">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-4xl font-extrabold text-brand-navy mb-2">Admin Dashboard</h1>
            <p className="text-brand-navy/60 font-medium">Manage pre-launch registrations.</p>
          </div>
          <div className="flex gap-4">
             <Link href="/" className="px-6 py-3 bg-white border border-brand-navy/10 rounded-full font-bold text-brand-navy hover:bg-slate-50 transition">
              Back to Site
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Workers Card */}
          <div className="bg-white p-8 rounded-3xl border border-brand-navy/10 shadow-sm flex flex-col">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-brand-cyan/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-brand-cyan" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-brand-navy">Worker Registrations</h2>
                <p className="text-brand-navy/50">{workers.length} Total</p>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-brand-navy/10">
                    <th className="pb-3 text-sm font-bold text-brand-navy/60">Name</th>
                    <th className="pb-3 text-sm font-bold text-brand-navy/60">Email</th>
                    <th className="pb-3 text-sm font-bold text-brand-navy/60">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {workers.map(w => (
                    <tr key={w.id} className="border-b border-brand-navy/5 hover:bg-slate-50">
                      <td className="py-4 text-sm font-medium text-brand-navy">{w.name}</td>
                      <td className="py-4 text-sm text-brand-navy/70">{w.email}</td>
                      <td className="py-4 text-sm text-brand-navy/50">{w.createdAt.toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {workers.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-brand-navy/40 text-sm">No worker registrations yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Employers Card */}
          <div className="bg-white p-8 rounded-3xl border border-brand-navy/10 shadow-sm flex flex-col">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-brand-navy flex items-center justify-center shadow-md shadow-brand-navy/20">
                <Building className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-brand-navy">Agency Registrations</h2>
                <p className="text-brand-navy/50">{employers.length} Total</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-brand-navy/10">
                    <th className="pb-3 text-sm font-bold text-brand-navy/60">Agency</th>
                    <th className="pb-3 text-sm font-bold text-brand-navy/60">Email</th>
                    <th className="pb-3 text-sm font-bold text-brand-navy/60">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {employers.map(e => (
                    <tr key={e.id} className="border-b border-brand-navy/5 hover:bg-slate-50">
                      <td className="py-4 text-sm font-medium text-brand-navy">{e.agencyName}</td>
                      <td className="py-4 text-sm text-brand-navy/70">{e.workEmail}</td>
                      <td className="py-4 text-sm text-brand-navy/50">{e.createdAt.toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {employers.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-brand-navy/40 text-sm">No agency registrations yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
