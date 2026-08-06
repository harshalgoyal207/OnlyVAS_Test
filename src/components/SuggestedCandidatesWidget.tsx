"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, CheckCircle2, Send } from "lucide-react";
import Link from "next/link";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";

interface WorkerMatch {
  id: string;
  score: number;
  breakdown: any;
  worker: {
    id: string;
    fullName: string;
    workerProfile: {
      careerLevel: string;
      timezone: string;
      skills: { skillName: string }[];
    };
  };
}

export function SuggestedCandidatesWidget({ jobId }: { jobId: string }) {
  const [matches, setMatches] = useState<WorkerMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`/api/jobs/${jobId}/matches`)
      .then(res => res.json())
      .then(data => {
        if (data.matches) setMatches(data.matches);
        if (data.message) setMessage(data.message);
      })
      .finally(() => setLoading(false));
  }, [jobId]);

  if (loading) return <div>Loading top candidates...</div>;

  return (
    <Card className="border-blue-200 shadow-sm mt-6">
      <CardHeader className="bg-blue-50/50 pb-4">
        <CardTitle className="text-lg flex items-center gap-2 text-blue-800">
          <Users className="w-5 h-5 text-blue-600" />
          Suggested Candidates
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        {matches.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <p>{message || "No suggestions available."}</p>
          </div>
        ) : (
          matches.map(m => (
            <div key={m.id} className="border rounded-xl p-4 bg-background flex flex-col justify-between items-start gap-4">
              <div className="flex justify-between w-full items-start">
                <div>
                  <h4 className="font-bold text-base">{m.worker.fullName}</h4>
                  <p className="text-sm text-muted-foreground">
                    {m.worker.workerProfile.careerLevel} • {m.worker.workerProfile.timezone}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {m.worker.workerProfile.skills.slice(0, 3).map((s: any) => (
                      <Badge key={s.skillName} variant="secondary" className="text-xs">{s.skillName}</Badge>
                    ))}
                    {m.worker.workerProfile.skills.length > 3 && (
                      <Badge variant="secondary" className="text-xs">+{m.worker.workerProfile.skills.length - 3}</Badge>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <HoverCard>
                    <HoverCardTrigger>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 font-bold px-3 py-1 cursor-help">
                        {m.score}% Match
                      </Badge>
                    </HoverCardTrigger>
                    <HoverCardContent align="end" className="w-64">
                      <h5 className="font-bold mb-2 text-sm border-b pb-2">Score Breakdown</h5>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between"><span>Skills</span><span>+{m.breakdown.skills}</span></div>
                        <div className="flex justify-between"><span>Timezone</span><span>+{m.breakdown.timezone}</span></div>
                        <div className="flex justify-between"><span>Language</span><span>+{m.breakdown.language}</span></div>
                        <div className="flex justify-between"><span>Experience</span><span>+{m.breakdown.experience}</span></div>
                        <div className="flex justify-between"><span>Salary</span><span>+{m.breakdown.salary}</span></div>
                        <div className="flex justify-between"><span>Verification</span><span>+{m.breakdown.verification}</span></div>
                        <div className="flex justify-between"><span>Assessments</span><span>+{m.breakdown.assessments}</span></div>
                      </div>
                    </HoverCardContent>
                  </HoverCard>
                </div>
              </div>
              <div className="w-full flex gap-2">
                 <Link href={`/dashboard/employer/workers/${m.worker.id}`} className="w-full">
                    <Button variant="outline" size="sm" className="w-full">View Profile</Button>
                 </Link>
                 <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700">
                    <Send className="w-4 h-4 mr-2" /> Invite to Apply
                 </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
