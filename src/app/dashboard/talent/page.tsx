import { getWorkerProfile } from "@/actions/profile";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ProfileForm } from "./profile-form";
import { ShieldCheck, UserCircle } from "lucide-react";
import { InterviewsWidget } from "@/components/InterviewsWidget";
import { TrialShiftsWidget } from "@/components/TrialShiftsWidget";
import { CareerProgressWidget } from "@/components/CareerProgressWidget";

export default async function TalentDashboard() {
  const session = await auth();
  if (session?.user.role !== "WORKER") redirect("/dashboard");

  const profile = await getWorkerProfile();

  return (
    <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-brand-navy">
            Welcome back, {session.user.name?.split(" ")[0] || "Talent"} 👋
          </h1>
          <p className="text-brand-navy/60 mt-1 text-sm">
            Manage your OnlyVAs Passport and track your applications.
          </p>
        </div>
        {!profile?.isVerified && (
          <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-2 rounded-xl font-semibold border border-amber-200 text-sm self-start sm:self-auto">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            Unverified Profile
          </div>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Profile Form — left 2/3 */}
        <div className="xl:col-span-2">
          <div className="bg-white rounded-2xl border border-brand-navy/10 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-brand-navy/5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-brand-cyan to-brand-navy flex items-center justify-center text-white text-lg font-bold shrink-0">
                {session.user.name?.[0]?.toUpperCase() || "U"}
              </div>
              <div>
                <h2 className="text-base font-bold text-brand-navy">Your Passport</h2>
                <p className="text-xs text-brand-navy/50 mt-0.5">Employers will see these details when you apply.</p>
              </div>
            </div>
            <div className="p-6">
              <ProfileForm initialData={profile} />
            </div>
          </div>
        </div>

        {/* Right Sidebar Widgets */}
        <div className="space-y-5">
          <CareerProgressWidget />
          <InterviewsWidget role="WORKER" />
          <TrialShiftsWidget role="WORKER" />
        </div>

      </div>
    </div>
  );
}
