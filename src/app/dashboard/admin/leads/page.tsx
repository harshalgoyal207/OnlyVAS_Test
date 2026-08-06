"use client";

import { useEffect, useState } from "react";
import { Download, Users, Briefcase, Filter, Loader2 } from "lucide-react";

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<"ALL" | "WORKER" | "EMPLOYER">("ALL");

  useEffect(() => {
    fetchLeads();
  }, [typeFilter]);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const url = new URL("/api/admin/leads", window.location.origin);
      if (typeFilter !== "ALL") {
        url.searchParams.set("type", typeFilter);
      }
      
      const res = await fetch(url.toString());
      const data = await res.json();
      if (data.success) {
        setLeads(data.leads);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    window.location.href = "/api/admin/leads/export";
  };

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-brand-navy">Lead Captures</h1>
          <p className="text-brand-navy/60">View and export waitlist registrations.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="bg-white border border-black/5 rounded-xl p-1 flex">
            <button
              onClick={() => setTypeFilter("ALL")}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${typeFilter === 'ALL' ? 'bg-brand-cyan text-white' : 'text-brand-navy/60 hover:bg-slate-50'}`}
            >
              All
            </button>
            <button
              onClick={() => setTypeFilter("WORKER")}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 ${typeFilter === 'WORKER' ? 'bg-brand-cyan text-white' : 'text-brand-navy/60 hover:bg-slate-50'}`}
            >
              <Users className="w-4 h-4" /> VAs
            </button>
            <button
              onClick={() => setTypeFilter("EMPLOYER")}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 ${typeFilter === 'EMPLOYER' ? 'bg-brand-cyan text-white' : 'text-brand-navy/60 hover:bg-slate-50'}`}
            >
              <Briefcase className="w-4 h-4" /> Employers
            </button>
          </div>
          
          <button
            onClick={handleExport}
            className="flex items-center gap-2 bg-brand-navy text-white px-4 py-2 rounded-xl font-bold hover:bg-brand-navy/90 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-brand-cyan" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-black/5 text-xs uppercase font-bold text-brand-navy/50">
                  <th className="p-4">Type</th>
                  <th className="p-4">Contact Info</th>
                  <th className="p-4">Details</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${
                        lead.type === 'EMPLOYER' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {lead.type}
                      </span>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-brand-navy text-sm">{lead.name}</p>
                      <p className="text-xs text-brand-navy/70">{lead.email}</p>
                      {lead.whatsapp && <p className="text-xs text-green-600 mt-1">WA: {lead.whatsapp}</p>}
                    </td>
                    <td className="p-4 text-sm text-brand-navy/80">
                      {lead.type === 'WORKER' ? (
                        <>
                          {lead.role && <div><span className="font-bold text-brand-navy">Role:</span> {lead.role}</div>}
                          {lead.experience && <div><span className="font-bold text-brand-navy">Exp:</span> {lead.experience}</div>}
                          {lead.country && <div><span className="font-bold text-brand-navy">Location:</span> {lead.country}</div>}
                        </>
                      ) : (
                        <>
                          {lead.agencyName && <div><span className="font-bold text-brand-navy">Agency:</span> {lead.agencyName}</div>}
                          {lead.hiringNeeds && <div><span className="font-bold text-brand-navy">Needs:</span> {lead.hiringNeeds}</div>}
                          {lead.teamSize && <div><span className="font-bold text-brand-navy">Size:</span> {lead.teamSize}</div>}
                        </>
                      )}
                    </td>
                    <td className="p-4 text-sm text-brand-navy/60 whitespace-nowrap">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                
                {leads.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-brand-navy/50">
                      No leads found for the selected filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
