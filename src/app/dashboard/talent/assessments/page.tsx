import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAssessments } from "@/actions/assessments";
import { AssessmentCard } from "./assessment-card";
import { Award, Star } from "lucide-react";

const AVAILABLE_ASSESSMENTS = [
  "English Proficiency",
  "Customer Support",
  "Sales Fundamentals",
  "Management & Leadership",
  "Spreadsheet Skills (Excel/Sheets)",
  "Social Media Strategy",
  "Video Editing (Premiere Pro)"
];

export default async function AssessmentsPage() {
  const session = await auth();
  if (session?.user.role !== "WORKER") redirect("/dashboard");

  const assessments = await getAssessments();
  const assessmentMap = new Map(assessments.map(a => [a.topic, a]));

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-brand-navy">Skills Assessments</h1>
        <p className="text-brand-navy/60 mt-1">Take tests to earn badges and prove your expertise to top agencies.</p>
      </div>

      <div className="bg-gradient-to-br from-brand-navy to-brand-navy/90 rounded-3xl p-8 shadow-sm text-white border border-brand-navy/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Award className="w-32 h-32" />
        </div>
        <div className="relative z-10">
          <h2 className="text-2xl font-bold mb-2">Stand out from the crowd</h2>
          <p className="text-white/70 max-w-xl mb-6">
            Workers with Platinum or Gold badges receive 3x more interview requests. 
            Your highest score is always kept, and you can retake a test once every 30 days.
          </p>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg border border-white/20 text-sm font-semibold">
              <Star className="w-4 h-4 text-yellow-400" /> Platinum (90-100%)
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg border border-white/20 text-sm font-semibold">
              <Star className="w-4 h-4 text-yellow-500" /> Gold (80-89%)
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg border border-white/20 text-sm font-semibold">
              <Star className="w-4 h-4 text-slate-300" /> Silver (70-79%)
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-brand-navy mb-4">Available Tests</h2>
        <div className="grid gap-4">
          {AVAILABLE_ASSESSMENTS.map(topic => {
            const current = assessmentMap.get(topic);
            return (
              <AssessmentCard 
                key={topic}
                topic={topic}
                currentScore={current?.score}
                currentBadge={current?.badge}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
