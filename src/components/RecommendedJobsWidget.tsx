"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, MapPin, Briefcase } from "lucide-react";
import Link from "next/link";

interface JobMatch {
  id: string;
  score: number;
  breakdown: any;
  job: {
    id: string;
    title: string;
    employer: { fullName: string };
    timezone: string;
    salaryMin: number;
    salaryMax: number;
  };
}

export function RecommendedJobsWidget() {
  const [matches, setMatches] = useState<JobMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/workers/me/recommended-jobs")
      .then(res => res.json())
      .then(data => {
        if (data.matches) {
          setMatches(data.matches);
        }
        if (data.message) {
          setMessage(data.message);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading recommendations...</div>;

  return (
    <Card className="border-purple-200 shadow-sm mt-6">
      <CardHeader className="bg-purple-50/50 pb-4">
        <CardTitle className="text-lg flex items-center gap-2 text-purple-800">
          <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
          Recommended For You
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        {matches.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <p>{message || "No recommendations found."}</p>
          </div>
        ) : (
          matches.map(m => (
            <div key={m.id} className="border rounded-xl p-4 bg-background flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h4 className="font-bold text-base text-brand-navy">{m.job.title}</h4>
                <p className="text-sm text-muted-foreground">
                  at {m.job.employer.fullName}
                </p>
                <div className="flex items-center gap-3 text-sm text-muted-foreground mt-2">
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4"/> {m.job.timezone}</span>
                  <span className="flex items-center gap-1"><Briefcase className="w-4 h-4"/> ${m.job.salaryMin} - ${m.job.salaryMax}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2 shrink-0">
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 font-bold px-3 py-1 text-sm">
                  {m.score}% Match
                </Badge>
                <p className="text-xs text-muted-foreground max-w-[200px] text-right">
                  {m.breakdown.timezone > 0 && "Timezone Match • "}
                  {m.breakdown.skills > 0 && "Skill Overlap • "}
                  {m.breakdown.salary > 0 && "Salary Fit"}
                </p>
                <Link href={`/dashboard/talent/jobs/${m.job.id}`}>
                  <Button size="sm" className="w-full mt-2">View Job</Button>
                </Link>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
