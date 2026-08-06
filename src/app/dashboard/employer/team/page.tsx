"use client";

import { useState, useEffect } from "react";
import { Users, Mail, Trash2, Edit2, ShieldAlert } from "lucide-react";

export default function TeamManagementPage() {
  const [agency, setAgency] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("VIEWER");
  const [isInviting, setIsInviting] = useState(false);

  useEffect(() => {
    fetch("/api/agencies/me")
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          setAgency(data);
          // In a real app, this endpoint would either return members or we'd fetch them separately
          // For demo, we'll pretend we fetch /api/agencies/[id]/team
          fetch(`/api/agencies/${data.id}/team`)
            .then(res => res.json())
            .then(teamData => {
                if(Array.isArray(teamData)) setMembers(teamData);
            }).catch(() => {});
        }
      });
  }, []);

  const onInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agency) return;
    
    setIsInviting(true);
    const res = await fetch(`/api/agencies/${agency.id}/team/invite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: inviteEmail, role: inviteRole })
    });
    
    if (res.ok) {
      alert("Invitation sent!");
      setInviteEmail("");
    } else {
      const err = await res.json();
      alert(`Error: ${err.error}`);
    }
    setIsInviting(false);
  };

  const onUpdateRole = async (memberId: string, newRole: string) => {
    if (!agency) return;
    const res = await fetch(`/api/agencies/${agency.id}/team/${memberId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: newRole })
    });
    
    if (res.ok) {
      const updated = await res.json();
      setMembers(members.map(m => m.id === memberId ? updated : m));
    } else {
      const err = await res.json();
      alert(`Error: ${err.error}`);
    }
  };

  const onRemove = async (memberId: string) => {
    if (!agency || !confirm("Are you sure you want to remove this member?")) return;
    
    const res = await fetch(`/api/agencies/${agency.id}/team/${memberId}`, {
      method: "DELETE"
    });
    
    if (res.ok) {
      setMembers(members.filter(m => m.id !== memberId));
    } else {
      const err = await res.json();
      alert(`Error: ${err.error}`);
    }
  };

  if (!agency) return <div className="py-12 text-center">Loading or no agency found...</div>;

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-brand-navy flex items-center gap-2"><Users className="w-8 h-8"/> Team Management</h1>
        <p className="text-brand-navy/60 mt-2">Manage access and roles for your agency team members.</p>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-brand-navy/10 shadow-sm flex flex-col md:flex-row gap-6">
        <div className="flex-1">
          <h3 className="font-bold text-brand-navy mb-4">Invite New Member</h3>
          <form onSubmit={onInvite} className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-xs font-bold text-brand-navy mb-1.5">Email Address</label>
              <input type="email" required value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="colleague@agency.com" className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-cyan" />
            </div>
            <div className="w-48">
              <label className="block text-xs font-bold text-brand-navy mb-1.5">Role</label>
              <select value={inviteRole} onChange={e => setInviteRole(e.target.value)} className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-cyan">
                <option value="ADMIN">Admin</option>
                <option value="RECRUITER">Recruiter</option>
                <option value="HIRING_MANAGER">Hiring Manager</option>
                <option value="VIEWER">Viewer</option>
              </select>
            </div>
            <button type="submit" disabled={isInviting} className="bg-brand-navy text-white px-6 py-2.5 rounded-xl font-bold hover:bg-brand-navy/90 h-[42px] flex items-center gap-2">
              <Mail className="w-4 h-4"/> Invite
            </button>
          </form>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-brand-navy/10 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-brand-navy/10">
          <h3 className="font-bold text-brand-navy">Active Team Members</h3>
        </div>
        
        {members.length === 0 ? (
          <div className="p-12 text-center text-brand-navy/60 text-sm">
            You don't have any team members yet.
          </div>
        ) : (
          <div className="divide-y divide-brand-navy/5">
            {members.map(member => (
              <div key={member.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-brand-cyan/20 flex items-center justify-center text-brand-cyan font-bold">
                    {member.user?.name?.[0] || 'U'}
                  </div>
                  <div>
                    <h4 className="font-bold text-brand-navy">{member.user?.name || member.user?.email || 'Unknown User'}</h4>
                    <p className="text-xs text-brand-navy/60">{member.status === 'PENDING' ? 'Invite Pending' : 'Active'}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <select 
                    value={member.role}
                    onChange={(e) => onUpdateRole(member.id, e.target.value)}
                    disabled={member.role === 'OWNER'}
                    className="bg-transparent border border-brand-navy/10 rounded-lg px-3 py-1.5 text-sm font-semibold text-brand-navy focus:outline-none focus:border-brand-cyan disabled:opacity-50"
                  >
                    <option value="OWNER">Owner</option>
                    <option value="ADMIN">Admin</option>
                    <option value="RECRUITER">Recruiter</option>
                    <option value="HIRING_MANAGER">Hiring Manager</option>
                    <option value="VIEWER">Viewer</option>
                  </select>
                  
                  {member.role !== 'OWNER' && (
                    <button onClick={() => onRemove(member.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4"/>
                    </button>
                  )}
                  {member.role === 'OWNER' && (
                    <div className="p-2 text-brand-cyan" title="Owners cannot be removed">
                      <ShieldAlert className="w-4 h-4"/>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
