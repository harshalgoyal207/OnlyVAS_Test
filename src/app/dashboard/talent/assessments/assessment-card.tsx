"use client";

import { useState } from "react";
import { submitAssessment } from "@/actions/assessments";
import { Loader2, Award, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

export function AssessmentCard({ topic, currentScore, currentBadge }: { topic: string, currentScore?: number, currentBadge?: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isTakingTest, setIsTakingTest] = useState(false);
  const router = useRouter();

  const handleTakeTest = async () => {
    setIsTakingTest(true);
    
    // Mock the test taking delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Generate a random score between 65 and 98
    const mockScore = Math.floor(Math.random() * (98 - 65 + 1) + 65);
    
    setIsLoading(true);
    await submitAssessment(topic, mockScore);
    setIsLoading(false);
    setIsTakingTest(false);
  };

  const getBadgeColor = (badge: string) => {
    switch(badge) {
      case "PLATINUM": return "bg-slate-200 text-slate-800 border-slate-300";
      case "GOLD": return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "SILVER": return "bg-gray-100 text-gray-800 border-gray-300";
      case "BRONZE": return "bg-orange-100 text-orange-800 border-orange-300";
      default: return "bg-slate-50 text-slate-500 border-slate-200";
    }
  };

  if (isTakingTest && !isLoading) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-brand-navy/10 shadow-sm flex flex-col items-center justify-center min-h-[160px] text-center">
        <Loader2 className="w-8 h-8 text-brand-cyan animate-spin mb-4" />
        <h3 className="font-bold text-brand-navy">Testing in progress...</h3>
        <p className="text-sm text-brand-navy/60 mt-1">Please do not close this window.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-brand-navy/10 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-brand-navy/20 transition-colors">
      <div className="flex gap-4 items-center">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${currentBadge ? getBadgeColor(currentBadge) : 'bg-slate-50 border-brand-navy/5'}`}>
          <Award className={`w-6 h-6 ${currentBadge ? '' : 'text-brand-navy/30'}`} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-brand-navy">{topic}</h3>
          <p className="text-sm text-brand-navy/60 mt-0.5">
            {currentBadge 
              ? `Score: ${currentScore}% • Top ${100 - currentScore!}% of talent`
              : "Demonstrate your proficiency to employers."
            }
          </p>
        </div>
      </div>
      
      <div className="flex items-center gap-4 w-full sm:w-auto">
        {currentBadge && (
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getBadgeColor(currentBadge)}`}>
            {currentBadge}
          </span>
        )}
        <button 
          onClick={handleTakeTest}
          disabled={isLoading}
          className="flex-1 sm:flex-none flex items-center justify-center gap-1 bg-brand-navy text-white hover:bg-brand-navy/90 px-4 py-2 rounded-lg font-semibold transition-colors text-sm disabled:opacity-70"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (currentBadge ? "Retake Test" : "Start Test")}
          {!isLoading && <ChevronRight className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
