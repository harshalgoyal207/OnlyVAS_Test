import { prisma } from "@/lib/prisma";

/**
 * Formula Weights (Total 100 points):
 * 1. Identity & Business Verification: 20%
 *    - 100 points if Identity and Business verification are verified.
 * 2. Hiring Volume: 15%
 *    - Scale up to 100 based on completed hires (e.g., 10+ hires = 100 points).
 * 3. Payment Reliability: 20%
 *    - Default 100 (neutral/perfect start) until Part 18 introduces real TrialShift payments.
 * 4. Average Review Rating: 25%
 *    - Scale 1-5 to 0-100 (e.g., 5 stars = 100 points).
 * 5. Disputes / Reports Penalty: 20%
 *    - Starts at 100, drops rapidly (e.g. -25 points per dispute, -10 per report)
 */
export async function recalculateAgencyScore(agencyId: string) {
  // 1. Verification (Max 20 points contribution)
  const verifications = await prisma.verification.findMany({
    where: { subjectType: "AGENCY", subjectId: agencyId, status: "VERIFIED" }
  });
  // Simplified assumption: if they have any verified record, give them max.
  const identityScore = verifications.length > 0 ? 100 : 0;
  const businessVerificationScore = verifications.length > 0 ? 100 : 0;
  
  const verificationComponent = ((identityScore + businessVerificationScore) / 200) * 20;

  // 2. Hiring Volume (Max 15 points contribution)
  const completedHiresCount = await prisma.hire.count({
    where: { agencyId, status: "COMPLETED" }
  });
  const hiringVolumeScore = Math.min(100, (completedHiresCount / 10) * 100);
  const hiringVolumeComponent = (hiringVolumeScore / 100) * 15;

  // 3. Payment Reliability (Max 20 points contribution)
  // STUB: Default to 100 until Part 18 introduces payment history
  const paymentReliabilityScore = 100;
  const paymentReliabilityComponent = (paymentReliabilityScore / 100) * 20;

  // 4. Reviews (Max 25 points contribution)
  const reviews = await prisma.review.findMany({
    where: {
      hire: { agencyId },
      direction: "WORKER_TO_EMPLOYER"
    },
    select: { rating: true }
  });
  let avgReviewRating = 0;
  let reviewScore = 50; // Neutral starting point if no reviews
  if (reviews.length > 0) {
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    avgReviewRating = Number((totalRating / reviews.length).toFixed(1));
    reviewScore = (avgReviewRating / 5) * 100;
  }
  const reviewComponent = (reviewScore / 100) * 25;

  // 5. Disputes / Reports Penalty (Max 20 points contribution)
  const agency = await prisma.agency.findUnique({
    where: { id: agencyId },
    include: { jobs: { select: { id: true } } }
  });

  let disputeCount = 0;
  let reportCount = 0;

  if (agency) {
    disputeCount = await prisma.dispute.count({
      where: { againstId: agency.ownerId }
    });

    reportCount = await prisma.report.count({
      where: {
        reportedType: "USER",
        reportedId: agency.ownerId
      }
    });
  }
  
  const penalty = (disputeCount * 25) + (reportCount * 10);
  const disputeScore = Math.max(0, 100 - penalty);
  const disputeComponent = (disputeScore / 100) * 20;

  // Calculate Overall Score (0-100)
  const overallScore = Math.round(
    verificationComponent +
    hiringVolumeComponent +
    paymentReliabilityComponent +
    reviewComponent +
    disputeComponent
  );

  // Update or Create the Reputation record
  await prisma.agencyReputation.upsert({
    where: { agencyId },
    create: {
      agencyId,
      identityScore,
      businessVerificationScore,
      completedHiresCount,
      paymentReliabilityScore,
      avgReviewRating,
      disputeCount,
      reportCount,
      overallScore,
      lastCalculatedAt: new Date()
    },
    update: {
      identityScore,
      businessVerificationScore,
      completedHiresCount,
      paymentReliabilityScore,
      avgReviewRating,
      disputeCount,
      reportCount,
      overallScore,
      lastCalculatedAt: new Date()
    }
  });
}
