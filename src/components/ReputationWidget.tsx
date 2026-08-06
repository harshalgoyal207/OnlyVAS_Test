import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Briefcase, Clock, ShieldCheck, Medal } from "lucide-react";

interface ReputationWidgetProps {
  reputation: {
    avgRating: number;
    completedJobs: number;
    attendanceRate: number;
    reliabilityScore: number;
    careerLevel: string;
    verifiedEmploymentCount: number;
    avgAssessmentScore: number;
  } | null;
}

export function ReputationWidget({ reputation }: ReputationWidgetProps) {
  if (!reputation) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Reputation & Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">No reputation data available yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Reputation & Stats</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium text-foreground">Average Rating</span>
          </div>
          <span className="font-semibold">{reputation.avgRating.toFixed(1)} / 5.0</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Briefcase className="w-4 h-4" />
            <span className="text-sm font-medium text-foreground">Jobs Completed</span>
          </div>
          <span className="font-semibold">{reputation.completedJobs}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-sm font-medium text-foreground">Reliability Score</span>
          </div>
          <span className="font-semibold">{reputation.reliabilityScore}%</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span className="text-sm font-medium text-foreground">Attendance</span>
          </div>
          <span className="font-semibold">{reputation.attendanceRate}%</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Medal className="w-4 h-4" />
            <span className="text-sm font-medium text-foreground">Career Level</span>
          </div>
          <span className="font-semibold capitalize">{reputation.careerLevel.toLowerCase()}</span>
        </div>

      </CardContent>
    </Card>
  );
}
