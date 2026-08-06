import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShieldCheck, Users, CreditCard, Star, AlertTriangle, Info } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface AgencyReputation {
  overallScore: number;
  identityScore: number;
  businessVerificationScore: number;
  completedHiresCount: number;
  paymentReliabilityScore: number;
  avgReviewRating: number;
  disputeCount: number;
  reportCount: number;
}

interface AgencyScoreWidgetProps {
  reputation: AgencyReputation | null;
}

export function AgencyScoreWidget({ reputation }: AgencyScoreWidgetProps) {
  if (!reputation) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Trust Score</CardTitle>
          <CardDescription>No reputation data available yet.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const {
    overallScore,
    identityScore,
    businessVerificationScore,
    completedHiresCount,
    paymentReliabilityScore,
    avgReviewRating,
    disputeCount,
    reportCount
  } = reputation;

  const isVerified = identityScore > 0 || businessVerificationScore > 0;

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              Trust Score
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="w-4 h-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>A weighted score (0-100) based on verification, hiring volume, payment history, reviews, and disputes.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardTitle>
            <CardDescription>Overall Agency Reputation</CardDescription>
          </div>
          <div className="text-3xl font-bold">
            <span className={overallScore >= 80 ? "text-green-600" : overallScore >= 50 ? "text-yellow-600" : "text-red-600"}>
              {overallScore}
            </span>
            <span className="text-muted-foreground text-sm ml-1">/ 100</span>
          </div>
        </div>
        <Progress value={overallScore} className="h-2 mt-4" />
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid gap-3 text-sm">
          {/* Verification Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-muted-foreground">
              <ShieldCheck className="w-4 h-4" />
              <span>Verification</span>
            </div>
            <span className={isVerified ? "text-green-600 font-medium" : "text-muted-foreground"}>
              {isVerified ? "Verified" : "Unverified"}
            </span>
          </div>

          {/* Hiring Volume */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="w-4 h-4" />
              <span>Hires Completed</span>
            </div>
            <span className="font-medium">{completedHiresCount}</span>
          </div>

          {/* Reviews */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Star className="w-4 h-4" />
              <span>Average Rating</span>
            </div>
            <span className="font-medium">
              {avgReviewRating > 0 ? `${avgReviewRating.toFixed(1)} / 5.0` : "No reviews"}
            </span>
          </div>

          {/* Payment Reliability */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-muted-foreground">
              <CreditCard className="w-4 h-4" />
              <span>Payment Reliability</span>
            </div>
            <span className="font-medium text-green-600">{paymentReliabilityScore}%</span>
          </div>

          {/* Disputes/Reports */}
          {(disputeCount > 0 || reportCount > 0) && (
            <div className="flex flex-col gap-2 pt-2 mt-2 border-t">
              <div className="flex items-center gap-2 text-red-500 font-medium">
                <AlertTriangle className="w-4 h-4" />
                <span>Account Warnings</span>
              </div>
              <div className="flex justify-between text-muted-foreground text-xs pl-6">
                <span>Active Disputes: {disputeCount}</span>
                <span>Reports: {reportCount}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
