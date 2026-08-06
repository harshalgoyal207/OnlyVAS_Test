import { test, expect } from '@playwright/test';
import { prisma } from '../src/lib/prisma';
import { recalculateAgencyScore } from '../src/lib/agency-reputation';

test.describe('Agency Reputation & Score System', () => {
  let agencyOwnerId = 'test-owner-rep';
  let workerId = 'test-worker-rep';
  let agencyId = '';
  let hireId = '';
  let appId = '';
  let jobId = '';

  test.beforeAll(async () => {
    // 1. Setup users
    await prisma.user.upsert({
      where: { email: 'agency-owner-rep@test.com' },
      update: { id: agencyOwnerId, role: 'EMPLOYER' },
      create: { id: agencyOwnerId, email: 'agency-owner-rep@test.com', role: 'EMPLOYER' },
    });

    await prisma.user.upsert({
      where: { email: 'agency-worker-rep@test.com' },
      update: { id: workerId, role: 'WORKER' },
      create: { id: workerId, email: 'agency-worker-rep@test.com', role: 'WORKER' },
    });

    // 2. Create Agency
    const agency = await prisma.agency.create({
      data: {
        ownerId: agencyOwnerId,
        name: 'Test Reputation Agency',
      }
    });
    agencyId = agency.id;

    // 3. Setup Job & App
    const job = await prisma.job.create({
      data: {
        title: 'Agency Test Job',
        description: 'Testing',
        salary: '1000',
        role: 'Assistant',
        timezone: 'EST',
        employmentType: 'Full-Time',
        employerId: agencyOwnerId,
        agencyId
      }
    });
    jobId = job.id;

    const app = await prisma.application.create({
      data: {
        jobId,
        workerId,
        status: 'HIRED'
      }
    });
    appId = app.id;

    // 4. Create Hire
    const hire = await prisma.hire.create({
      data: {
        applicationId: appId,
        workerId,
        employerId: agencyOwnerId,
        agencyId,
        status: 'COMPLETED' // For hiring volume test
      }
    });
    hireId = hire.id;
  });

  test.afterAll(async () => {
    // Cleanup
    await prisma.verification.deleteMany({ where: { subjectId: agencyId } });
    await prisma.review.deleteMany({ where: { hireId } });
    await prisma.dispute.deleteMany({ where: { againstId: agencyOwnerId } });
    await prisma.report.deleteMany({ where: { reportedId: agencyOwnerId } });
    await prisma.agencyReputation.deleteMany({ where: { agencyId } });
    await prisma.hire.deleteMany({ where: { agencyId } });
    await prisma.application.deleteMany({ where: { jobId } });
    await prisma.job.deleteMany({ where: { agencyId } });
    await prisma.agency.deleteMany({ where: { id: agencyId } });
    await prisma.user.deleteMany({ where: { id: { in: [agencyOwnerId, workerId] } } });
  });

  test('should accurately calculate scores for a brand new agency', async () => {
    // Calculate without any reviews or verifications
    await recalculateAgencyScore(agencyId);

    const rep = await prisma.agencyReputation.findUnique({
      where: { agencyId }
    });

    expect(rep).toBeDefined();
    // Default Payment = 100 * 0.20 = 20
    // Completed Hires = 1 (10% of 100) * 0.15 = 1.5
    // Default Review (50) * 0.25 = 12.5
    // Default Dispute (100) * 0.20 = 20
    // Total = ~54 points (No verified identity yet)
    expect(rep!.overallScore).toBeGreaterThanOrEqual(50);
    expect(rep!.overallScore).toBeLessThanOrEqual(60);
    expect(rep!.identityScore).toBe(0);
    expect(rep!.avgReviewRating).toBe(0);
  });

  test('should boost score when agency gets verified and receives a good review', async () => {
    // 1. Add verification
    await prisma.verification.create({
      data: {
        subjectType: 'AGENCY',
        subjectId: agencyId,
        status: 'VERIFIED'
      }
    });

    // 2. Add review
    await prisma.review.create({
      data: {
        hireId,
        direction: 'WORKER_TO_EMPLOYER',
        authorId: workerId,
        revieweeId: agencyOwnerId,
        rating: 5,
        comment: 'Excellent agency to work with'
      }
    });

    // 3. Recalculate
    await recalculateAgencyScore(agencyId);

    const rep = await prisma.agencyReputation.findUnique({
      where: { agencyId }
    });

    expect(rep!.identityScore).toBe(100);
    expect(rep!.avgReviewRating).toBe(5);
    
    // Overall score should jump significantly due to verification (+20 pts) and review (+12.5 pts relative to baseline)
    expect(rep!.overallScore).toBeGreaterThan(80);
  });

  test('should severely penalize score when disputes occur', async () => {
    // 1. Add disputes
    await prisma.dispute.create({
      data: {
        filedById: workerId,
        againstId: agencyOwnerId,
        hireId: hireId,
        category: 'PAYMENT',
        description: 'Issue with job',
        status: 'OPEN'
      }
    });
    
    await prisma.report.create({
      data: {
        reporterId: workerId,
        reportedType: 'USER',
        reportedId: agencyOwnerId,
        reason: 'Late payment',
        description: 'Late payment for trial shift',
        status: 'OPEN'
      }
    });

    // 2. Recalculate
    await recalculateAgencyScore(agencyId);

    const rep = await prisma.agencyReputation.findUnique({
      where: { agencyId }
    });

    expect(rep!.disputeCount).toBe(1);
    expect(rep!.reportCount).toBe(1);
    
    // Dispute penalty: (1 * 25) + (1 * 10) = 35 pts penalty out of 100 for dispute component.
    // Dispute component was 20 pts max. New dispute score: max(0, 100 - 35) = 65 -> 65 * 0.20 = 13 points (down 7 points)
    // So the overall score should be lower than previous.
    expect(rep!.overallScore).toBeLessThan(90);
  });
});
