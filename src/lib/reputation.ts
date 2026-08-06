import { prisma } from "@/lib/prisma";

export async function recalculateWorkerReputation(workerId: string) {
  // Aggregate completed jobs
  const completedHires = await prisma.hire.count({
    where: {
      workerId,
      status: "COMPLETED"
    }
  });

  // Aggregate reviews received by the worker
  const reviews = await prisma.review.findMany({
    where: {
      revieweeId: workerId
    },
    select: { rating: true }
  });

  let avgRating = 0;
  if (reviews.length > 0) {
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    avgRating = Number((totalRating / reviews.length).toFixed(1));
  }

  // Aggregate assessment scores
  const badges = await prisma.workerBadge.findMany({
    where: { userId: workerId },
    select: { score: true }
  });

  let avgAssessmentScore = 0;
  if (badges.length > 0) {
    const totalScore = badges.reduce((sum, badge) => sum + badge.score, 0);
    avgAssessmentScore = Math.round(totalScore / badges.length);
  }

  // Calculate Reliability
  const noShows = await prisma.dispute.count({
    where: {
      againstId: workerId,
      category: "NOSHOW",
      status: { notIn: ["DISMISSED"] } // Only count open, under review, or resolved
    }
  });
  
  const reliabilityScore = Math.max(0, 100 - (noShows * 10));

  // Update or Create the Reputation record
  await prisma.workerReputation.upsert({
    where: { workerId },
    create: {
      workerId,
      completedJobs: completedHires,
      avgRating,
      avgAssessmentScore,
      reliabilityScore,
      noShows,
      attendanceRate: 100, // Placeholder
      careerLevel: "NEW", // Will be re-evaluated next
      lastCalculatedAt: new Date()
    },
    update: {
      completedJobs: completedHires,
      avgRating,
      avgAssessmentScore,
      reliabilityScore,
      noShows,
      lastCalculatedAt: new Date()
    }
  });

  // Now properly calculate career level thresholds and emit milestones
  const { recalculateCareerLevel } = await import('./career');
  await recalculateCareerLevel(workerId);
}
