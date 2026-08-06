"use client";

import { useState } from "react";
import { UserPlus, Mail, Shield, Trash2, Loader2 } from "lucide-react";
import { inviteTeamMember, removeTeamMember } from "@/actions/agency-team";
import { useRouter } from "next/navigation";

export function TeamClient({ initialTeam }: { initialTeam: any[] }) {
  const router = useRouter();
  const [isInviting, setIsInviting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleInvite = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsInviting(true);
    setError("");
    setSuccess("");

    const formData = new FormData(e.currentTarget);
    const result = await inviteTeamMember(formData);

    setIsInviting(false);
    if (result.success) {
      setSuccess("Team member invited successfully");
      (e.target as HTMLFormElement).reset();
      router.refresh();
    } else {
      setError(result.error || "Failed to invite member");
    }
  };

  const handleRemove = async (userId: string) => {
    if (!confirm("Are you sure you want to remove this team member?")) return;
    
    const result = await removeTeamMember(userId);
    if (result.success) {
      router.refresh();
    } else {
      alert(result.error || "Failed to remove member");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Team List */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-3xl p-6 border border-brand-navy/10 shadow-sm">
          <h2 className="text-xl font-bold text-brand-navy mb-6">Active Members</h2>
          
          {initialTeam.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-brand-navy/20">
              <UsersIcon className="w-12 h-12 text-brand-navy/30 mx-auto mb-3" />
              <h3 className="text-brand-navy font-semibold">No team members yet</h3>
              <p className="text-brand-navy/60 text-sm mt-1">Invite colleagues to help manage your candidates.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {initialTeam.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-4 rounded-xl border border-brand-navy/5 hover:border-brand-navy/10 bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-cyan to-brand-navy flex items-center justify-center text-white font-bold">
                      {member.user.name?.[0]?.toUpperCase() || "U"}
                    </div>
                    <div>
                      <div className="font-semibold text-brand-navy flex items-center gap-2">
                        {member.user.name} 
                        {member.user.name === "Pending Invite" && (
                          <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Pending</span>
                        )}
                      </div>
                      <div className="text-sm text-brand-navy/60 flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {member.user.email}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 text-xs font-semibold bg-white px-3 py-1.5 rounded-lg border border-brand-navy/10 text-brand-navy/70">
                      <Shield className="w-3.5 h-3.5" />
                      {member.role}
                    </div>
                    
                    <button 
                      onClick={() => handleRemove(member.userId)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Invite Form */}
      <div>
        <div className="bg-slate-50 rounded-3xl p-6 border border-brand-navy/5 sticky top-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-brand-navy/5 rounded-full flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-brand-navy" />
            </div>
            <h2 className="text-lg font-bold text-brand-navy">Invite Member</h2>
          </div>

          {error && <div className="mb-4 p-3 bg-red-100 text-red-600 rounded-xl text-sm font-semibold border border-red-200">{error}</div>}
          {success && <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-xl text-sm font-semibold border border-green-200">{success}</div>}

          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-brand-navy/60 uppercase tracking-wider mb-1.5">Email Address</label>
              <input 
                type="email" 
                name="email"
                required
                placeholder="colleague@agency.com"
                className="w-full bg-white border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-brand-navy/60 uppercase tracking-wider mb-1.5">Role / Permissions</label>
              <select 
                name="role"
                required
                defaultValue="RECRUITER"
                className="w-full bg-white border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all"
              >
                <option value="ADMIN">Admin (Full Access)</option>
                <option value="RECRUITER">Recruiter (Post Jobs, Message Candidates)</option>
                <option value="HIRING_MANAGER">Hiring Manager (Review Candidates)</option>
                <option value="VIEWER">Viewer (Read Only)</option>
              </select>
            </div>

            <button 
              type="submit" 
              disabled={isInviting}
              className="w-full bg-brand-navy text-white px-6 py-3 rounded-xl font-bold hover:bg-brand-navy/90 transition-colors disabled:opacity-70 flex justify-center items-center gap-2 mt-2"
            >
              {isInviting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Send Invitation
            </button>
          </form>
          
          <div className="mt-6 pt-6 border-t border-brand-navy/10">
            <h4 className="text-xs font-bold text-brand-navy uppercase tracking-wider mb-2">Role Descriptions</h4>
            <ul className="text-xs text-brand-navy/60 space-y-2">
              <li><strong className="text-brand-navy">Admin:</strong> Can manage team, billing, and all jobs.</li>
              <li><strong className="text-brand-navy">Recruiter:</strong> Can post jobs and chat with talent.</li>
              <li><strong className="text-brand-navy">Hiring Manager:</strong> Can review and approve/reject candidates.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function UsersIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}
