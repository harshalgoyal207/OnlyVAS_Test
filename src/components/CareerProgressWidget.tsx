"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, TrendingUp, Award, CheckCircle2 } from "lucide-react";

interface CareerData {
  currentLevel: string;
  completedJobs: number;
  avgRating: number;
  badgesCount: number;
  nextLevel: string;
  progress: number;
  requirements: {
    jobs: number;
    rating: number;
    badges: number;
  };
  milestones: any[];
}

export function CareerProgressWidget() {
  const [data, setData] = useState<CareerData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/workers/me/career-progress")
      .then(res => res.json())
      .then(d => {
        if (!d.error) setData(d);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Card className="border-brand-navy/10 shadow-sm">
        <CardContent className="flex justify-center p-8">
          <Loader2 className="w-8 h-8 animate-spin text-brand-cyan" />
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  return (
    <Card className="border-brand-navy/10 shadow-sm">
      <CardHeader className="pb-3 border-b border-brand-navy/5 bg-slate-50">
        <CardTitle className="flex items-center gap-2 text-brand-navy">
          <TrendingUp className="w-5 h-5 text-brand-cyan" />
          Career Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-sm text-brand-navy/60 font-medium">Current Level</p>
            <h3 className="text-3xl font-extrabold text-brand-navy tracking-tight">{data.currentLevel}</h3>
          </div>
          {data.nextLevel !== "MAX" && (
            <div className="text-right">
              <p className="text-sm text-brand-navy/60 font-medium">Next Level</p>
              <p className="font-bold text-brand-navy">{data.nextLevel}</p>
            </div>
          )}
        </div>

        {data.nextLevel !== "MAX" ? (
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-brand-navy/70">
              <span>Progress</span>
              <span>{data.progress}%</span>
            </div>
            <Progress value={data.progress} className="h-2" />
            <div className="text-xs text-brand-navy/60 bg-slate-50 p-3 rounded-lg border mt-3 space-y-1">
              <p className="font-semibold mb-2">Requirements for {data.nextLevel}:</p>
              <p className="flex justify-between">
                <span>Completed Jobs:</span> 
                <span className={data.completedJobs >= data.requirements.jobs ? "text-green-600 font-bold" : ""}>
                  {data.completedJobs} / {data.requirements.jobs}
                </span>
              </p>
              <p className="flex justify-between">
                <span>Avg Rating:</span> 
                <span className={data.avgRating >= data.requirements.rating ? "text-green-600 font-bold" : ""}>
                  {data.avgRating} / {data.requirements.rating.toFixed(1)}
                </span>
              </p>
              <p className="flex justify-between">
                <span>Assessments:</span> 
                <span className={data.badgesCount >= data.requirements.badges ? "text-green-600 font-bold" : ""}>
                  {data.badgesCount} / {data.requirements.badges}
                </span>
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-green-50 text-green-700 p-4 rounded-xl border border-green-200 text-center font-bold">
            You have reached the maximum career level!
          </div>
        )}

        {data.milestones && data.milestones.length > 0 && (
          <div>
            <h4 className="font-bold text-brand-navy mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" /> Recent Milestones
            </h4>
            <div className="space-y-3 relative before:absolute before:inset-y-0 before:left-2 before:w-0.5 before:bg-brand-navy/10 pl-6">
              {data.milestones.slice(0, 3).map((m, i) => (
                <div key={m.id} className="relative">
                  <div className="absolute -left-6 top-1 w-4 h-4 bg-white border-2 border-brand-cyan rounded-full" />
                  <p className="text-sm font-semibold text-brand-navy">{m.description}</p>
                  <p className="text-xs text-brand-navy/50">{new Date(m.achievedAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {data.milestones.length === 0 && (
          <div className="text-sm text-center p-4 bg-slate-50 rounded-xl border border-dashed border-slate-300 text-muted-foreground">
            Complete your first job to start earning milestones!
          </div>
        )}
      </CardContent>
    </Card>
  );
}
