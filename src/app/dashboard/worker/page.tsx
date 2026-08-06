"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  Briefcase,
  MessageSquare,
  Bookmark,
  Calendar,
  Star,
  Award,
  ChevronRight,
  Loader2,
  BookmarkMinus,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
  Zap,
} from "lucide-react";

const statusStyle: Record<string, string> = {
  HIRED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
  WITHDRAWN: "bg-red-100 text-red-600",
  REVIEWING: "bg-blue-100 text-blue-700",
  SHORTLISTED: "bg-purple-100 text-purple-700",
  APPLIED: "bg-brand-cyan/10 text-brand-cyan",
  DEFAULT: "bg-slate-100 text-slate-600",
};

function StatusBadge({ status }: { status: string }) {
  const cls = statusStyle[status] || statusStyle.DEFAULT;
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap ${cls}`}>
      {status.replace(/_/g, " ")}
    </span>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  color,
  href,
}: {
  icon: any;
  label: string;
  value: string | number;
  color: string;
  href?: string;
}) {
  const inner = (
    <div className="bg-white rounded-2xl border border-black/5 shadow-sm p-4 md:p-5 flex items-center gap-4 hover:shadow-md transition-shadow group">
      <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center shrink-0`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-brand-navy/50 truncate">{label}</p>
        <p className="text-xl md:text-2xl font-bold text-brand-navy truncate">{value}</p>
      </div>
      {href && <ChevronRight className="w-4 h-4 text-brand-navy/20 group-hover:text-brand-cyan transition-colors shrink-0" />}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

export default function WorkerDashboard() {
  const { data: session } = useSession();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [unsaving, setUnsaving] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch("/api/dashboard/worker");
      if (res.ok) setData(await res.json());
    } catch (e) {
      console.error("Error fetching dashboard data", e);
    } finally {
      setLoading(false);
    }
  };

  const handleUnsaveJob = async (jobId: string) => {
    setUnsaving(jobId);
    try {
      await fetch(`/api/jobs/${jobId}/save`, { method: "DELETE" });
      setData((prev: any) => ({
        ...prev,
        savedJobs: prev.savedJobs.filter((j: any) => j.id !== jobId),
      }));
    } catch (e) {
      console.error(e);
    } finally {
      setUnsaving(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-brand-cyan animate-spin" />
          <p className="text-sm text-brand-navy/50 font-medium">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <p className="text-brand-navy font-semibold">Failed to load dashboard</p>
          <button
            onClick={fetchDashboardData}
            className="mt-4 px-4 py-2 bg-brand-cyan text-white text-sm font-bold rounded-xl hover:bg-brand-cyan/90 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const firstName = session?.user?.name?.split(" ")[0] || "there";
  const careerLevel = data.profile?.careerLevel || "Newcomer";
  const applications = data.applications || [];
  const savedJobs = data.savedJobs || [];
  const interviews = data.interviews || [];
  const reviews = data.reviews || [];

  return (
    <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-brand-navy">
            Welcome back, {firstName}! 👋
          </h1>
          <p className="text-brand-navy/50 text-sm mt-1">
            Here's what's happening with your job search today.
          </p>
        </div>
        <Link
          href="/jobs"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-navy text-white text-sm font-bold rounded-xl hover:bg-brand-navy/90 transition-colors self-start sm:self-auto"
        >
          <Zap className="w-4 h-4" />
          Browse Jobs
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <MetricCard
          icon={Briefcase}
          label="Applications"
          value={applications.length}
          color="bg-brand-cyan/10 text-brand-cyan"
          href="/dashboard/worker/applications"
        />
        <MetricCard
          icon={MessageSquare}
          label="Unread Messages"
          value={data.unreadMessagesCount || 0}
          color="bg-blue-100 text-blue-600"
          href="/dashboard/messages"
        />
        <MetricCard
          icon={Bookmark}
          label="Saved Jobs"
          value={savedJobs.length}
          color="bg-purple-100 text-purple-600"
        />
        <MetricCard
          icon={Award}
          label="Career Level"
          value={careerLevel}
          color="bg-amber-100 text-amber-600"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Left — Applications + Saved Jobs */}
        <div className="xl:col-span-2 space-y-6">

          {/* Applications */}
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-black/5 flex items-center justify-between">
              <h2 className="font-bold text-brand-navy flex items-center gap-2 text-sm md:text-base">
                <Briefcase className="w-4 h-4 text-brand-cyan shrink-0" />
                Recent Applications
              </h2>
              <Link
                href="/dashboard/worker/applications"
                className="text-xs font-semibold text-brand-cyan hover:underline flex items-center gap-1"
              >
                View all <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="divide-y divide-black/5">
              {!applications.length ? (
                <div className="py-12 text-center">
                  <Briefcase className="w-8 h-8 text-brand-navy/20 mx-auto mb-3" />
                  <p className="text-sm text-brand-navy/40 font-medium">No applications yet</p>
                  <Link href="/jobs" className="mt-3 inline-block text-xs text-brand-cyan font-semibold hover:underline">
                    Browse open jobs →
                  </Link>
                </div>
              ) : (
                applications.slice(0, 5).map((app: any) => (
                  <div key={app.id} className="px-5 py-4 hover:bg-slate-50 transition-colors flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brand-navy/5 flex items-center justify-center text-brand-navy/40 shrink-0">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-brand-navy text-sm truncate">{app.job?.title || "Untitled Job"}</p>
                      <p className="text-xs text-brand-navy/50 truncate">{app.job?.employer?.name || "Unknown Agency"}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Saved Jobs */}
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-black/5 flex items-center justify-between">
              <h2 className="font-bold text-brand-navy flex items-center gap-2 text-sm md:text-base">
                <Bookmark className="w-4 h-4 text-purple-500 shrink-0" />
                Saved Jobs
              </h2>
              <Link
                href="/jobs"
                className="text-xs font-semibold text-brand-cyan hover:underline flex items-center gap-1"
              >
                Find more <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="divide-y divide-black/5">
              {!savedJobs.length ? (
                <div className="py-12 text-center">
                  <Bookmark className="w-8 h-8 text-brand-navy/20 mx-auto mb-3" />
                  <p className="text-sm text-brand-navy/40 font-medium">No saved jobs yet</p>
                  <Link href="/jobs" className="mt-3 inline-block text-xs text-brand-cyan font-semibold hover:underline">
                    Explore jobs →
                  </Link>
                </div>
              ) : (
                savedJobs.map((job: any) => (
                  <div key={job.id} className="px-5 py-4 hover:bg-slate-50 transition-colors flex items-center gap-3 group">
                    <div className="flex-1 min-w-0">
                      <Link href={`/jobs/${job.id}`} className="font-semibold text-brand-navy text-sm hover:text-brand-cyan transition-colors block truncate">
                        {job.title}
                      </Link>
                      <p className="text-xs text-brand-navy/50 mt-0.5 truncate">
                        {job.employer?.name}{job.salary ? ` · ${job.salary}` : ""}
                      </p>
                    </div>
                    <button
                      onClick={() => handleUnsaveJob(job.id)}
                      disabled={unsaving === job.id}
                      className="p-2 text-brand-navy/30 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100"
                      title="Unsave"
                    >
                      {unsaving === job.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <BookmarkMinus className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right — Sidebar Widgets */}
        <div className="space-y-6">

          {/* Profile CTA */}
          <section className="bg-gradient-to-br from-brand-navy to-brand-navy/90 text-white rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-28 h-28 bg-brand-cyan/20 rounded-bl-full" />
            <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/5 rounded-tr-full" />
            <div className="relative">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center mb-4">
                <User className="w-5 h-5 text-brand-cyan" />
              </div>
              <h3 className="font-bold text-base mb-1">Worker Passport</h3>
              <p className="text-xs text-white/60 mb-5">Keep your profile updated to stand out to top agencies.</p>
              <Link
                href="/dashboard/talent/profile"
                className="flex items-center justify-center gap-2 w-full bg-brand-cyan hover:bg-brand-cyan/90 text-white font-bold py-2.5 rounded-xl transition-colors text-sm"
              >
                Edit Profile
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </section>

          {/* Upcoming Interviews */}
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-5">
            <h2 className="font-bold text-brand-navy flex items-center gap-2 mb-4 text-sm">
              <Calendar className="w-4 h-4 text-blue-500 shrink-0" />
              Upcoming Interviews
            </h2>
            {!interviews.length ? (
              <div className="text-center py-6 bg-slate-50 rounded-xl border border-dashed border-black/10">
                <Calendar className="w-7 h-7 text-brand-navy/20 mx-auto mb-2" />
                <p className="text-xs font-medium text-brand-navy/40">No interviews scheduled</p>
              </div>
            ) : (
              <div className="space-y-3">
                {interviews.slice(0, 3).map((iv: any) => (
                  <div key={iv.id} className="flex items-start gap-3 p-3 bg-blue-50 rounded-xl">
                    <Clock className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-brand-navy truncate">{iv.application?.job?.title}</p>
                      <p className="text-xs text-brand-navy/50">{iv.scheduledAt ? new Date(iv.scheduledAt).toLocaleDateString() : "TBD"}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Reviews */}
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-5">
            <h2 className="font-bold text-brand-navy flex items-center gap-2 mb-4 text-sm">
              <Star className="w-4 h-4 text-amber-400 shrink-0" />
              Recent Reviews
            </h2>
            {!reviews.length ? (
              <div className="text-center py-6 bg-slate-50 rounded-xl border border-dashed border-black/10">
                <Star className="w-7 h-7 text-brand-navy/20 mx-auto mb-2" />
                <p className="text-xs font-medium text-brand-navy/40">No reviews yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.slice(0, 3).map((r: any) => (
                  <div key={r.id} className="p-3 bg-amber-50 rounded-xl">
                    <div className="flex items-center gap-1 mb-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < r.rating ? "text-amber-400 fill-amber-400" : "text-slate-300"}`} />
                      ))}
                    </div>
                    {r.comment && <p className="text-xs text-brand-navy/70 line-clamp-2">{r.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Quick Actions */}
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-5">
            <h2 className="font-bold text-brand-navy text-sm mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-cyan shrink-0" />
              Quick Actions
            </h2>
            <div className="space-y-2">
              {[
                { label: "Take an Assessment", href: "/dashboard/talent/assessments", icon: Award, color: "text-amber-500" },
                { label: "Get Verified", href: "/dashboard/talent/verification", icon: CheckCircle2, color: "text-emerald-500" },
                { label: "View Trial Shifts", href: "/dashboard/talent/trials", icon: Calendar, color: "text-blue-500" },
              ].map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors group"
                >
                  <action.icon className={`w-4 h-4 shrink-0 ${action.color}`} />
                  <span className="text-sm font-medium text-brand-navy/70 group-hover:text-brand-navy transition-colors">{action.label}</span>
                  <ChevronRight className="w-3 h-3 ml-auto text-brand-navy/20 group-hover:text-brand-cyan transition-colors" />
                </Link>
              ))}
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
