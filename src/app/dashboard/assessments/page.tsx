import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import { GraduationCap, Trophy, ChevronRight, Clock, Star } from "lucide-react";

export default async function AssessmentsPage() {
  const session = await auth();
  if (!session || session.user.role !== "WORKER") redirect("/dashboard");

  const completedAssessments = await db.assessment.findMany({
    where: { userId: session.user.id }
  });

  const availableTests = [
    { id: "english", title: "English Proficiency", description: "Test your grammar, vocabulary, and reading comprehension.", time: "15 mins", icon: "🇬🇧" },
    { id: "customer-support", title: "Customer Support", description: "Scenario-based questions on handling angry customers and resolving tickets.", time: "20 mins", icon: "🎧" },
    { id: "sales", title: "Sales & Negotiation", description: "Test your ability to close deals and handle objections.", time: "25 mins", icon: "💰" },
    { id: "management", title: "Project Management", description: "Evaluate your skills in task delegation and timeline management.", time: "30 mins", icon: "📊" },
  ];

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case "PLATINUM": return "bg-slate-800 text-slate-100 border-slate-700";
      case "GOLD": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "SILVER": return "bg-slate-100 text-slate-800 border-slate-200";
      case "BRONZE": return "bg-orange-100 text-orange-800 border-orange-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-brand-navy flex items-center gap-2">
          <GraduationCap className="w-8 h-8 text-brand-cyan" />
          Skill Assessments
        </h1>
        <p className="text-brand-navy/60 mt-1">
          Take tests to earn badges on your Passport. Top-tier agencies filter for workers with Gold and Platinum badges!
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {availableTests.map(test => {
          const completed = completedAssessments.find(a => a.topic.toLowerCase() === test.id.replace("-", " "));
          
          return (
            <div key={test.id} className="bg-white rounded-2xl p-6 border border-brand-navy/10 shadow-sm flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-2xl border border-slate-100">
                  {test.icon}
                </div>
                {completed && (
                  <div className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1 ${getBadgeColor(completed.badge)}`}>
                    <Trophy className="w-3 h-3" />
                    {completed.badge} ({completed.score}%)
                  </div>
                )}
              </div>
              
              <h3 className="text-lg font-bold text-brand-navy mb-2">{test.title}</h3>
              <p className="text-sm text-brand-navy/60 flex-1 mb-6">
                {test.description}
              </p>
              
              <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center gap-1.5 text-xs font-bold text-brand-navy/40">
                  <Clock className="w-4 h-4" />
                  {test.time}
                </div>
                
                {completed ? (
                  <button disabled className="text-sm font-bold text-brand-navy/40 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
                    Completed
                  </button>
                ) : (
                  <Link 
                    href={`/dashboard/assessments/${test.id}`}
                    className="flex items-center gap-1 text-sm font-bold text-white bg-brand-navy px-4 py-2 rounded-lg hover:bg-brand-navy/90 transition-colors"
                  >
                    Start Test
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
