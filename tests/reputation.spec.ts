import { test, expect } from '@playwright/test';
import { prisma } from '../src/lib/prisma';

test.describe('Worker Reviews & Reputation System', () => {
  let workerId = 'test-worker-rep';
  let employerId = 'test-employer-rep';
  let jobId = '';
  let appId = '';
  let hireId = '';

  test.beforeAll(async () => {
    // 1. Setup users
    await prisma.user.upsert({
      where: { email: 'worker-rep@test.com' },
      update: { id: workerId, role: 'WORKER' },
      create: { id: workerId, email: 'worker-rep@test.com', role: 'WORKER' },
    });

    await prisma.user.upsert({
      where: { email: 'employer-rep@test.com' },
      update: { id: employerId, role: 'EMPLOYER' },
      create: { id: employerId, email: 'employer-rep@test.com', role: 'EMPLOYER' },
    });

    // 2. Setup job and application
    const job = await prisma.job.create({
      data: {
        title: 'Test Job',
        description: 'Reputation Test',
        salary: '1000',
        role: 'Assistant',
        timezone: 'EST',
        employmentType: 'Full-Time',
        employerId
      }
    });
    jobId = job.id;

    const app = await prisma.application.create({
      data: {
        jobId,
        workerId,
        status: 'APPLIED'
      }
    });
    appId = app.id;
  });

  test.afterAll(async () => {
    // Cleanup
    await prisma.review.deleteMany({ where: { hireId } });
    await prisma.workerReputation.deleteMany({ where: { workerId } });
    await prisma.hire.deleteMany({ where: { workerId } });
    await prisma.application.deleteMany({ where: { workerId } });
    await prisma.job.deleteMany({ where: { employerId } });
    await prisma.user.deleteMany({ where: { id: { in: [workerId, employerId] } } });
  });

  test('should handle hire creation, reviewing, and reputation recalculation', async () => {
    // We are verifying the DB logic directly simulating the API layer rules

    // 1. Simulate HIRED transition (creates Hire record)
    const hire = await prisma.hire.create({
      data: {
        applicationId: appId,
        workerId,
        employerId,
        status: 'ACTIVE'
      }
    });
    hireId = hire.id;

    // 2. Worker leaves a review for Employer (should succeed if active > 14 days, but for test we'll force complete)
    await prisma.hire.update({
      where: { id: hireId },
      data: { status: 'COMPLETED' }
    });

    // Create review (Simulating POST /api/reviews behavior)
    const review1 = await prisma.review.create({
      data: {
        hireId,
        direction: 'WORKER_TO_EMPLOYER',
        authorId: workerId,
        revieweeId: employerId,
        rating: 5,
        comment: 'Great boss'
      }
    });

    expect(review1.id).toBeDefined();

    // 3. Employer leaves a review for Worker
    const review2 = await prisma.review.create({
      data: {
        hireId,
        direction: 'EMPLOYER_TO_WORKER',
        authorId: employerId,
        revieweeId: workerId,
        rating: 4,
        comment: 'Good work'
      }
    });

    expect(review2.rating).toBe(4);

    // 4. Test unique constraint violation (Cannot review twice)
    let duplicateError = false;
    try {
      await prisma.review.create({
        data: {
          hireId,
          direction: 'EMPLOYER_TO_WORKER',
          authorId: employerId,
          revieweeId: workerId,
          rating: 3
        }
      });
    } catch (e) {
      duplicateError = true;
    }
    expect(duplicateError).toBe(true);

    // 5. Reputation Recalculation Trigger (simulate what API does synchronously)
    const { recalculateWorkerReputation } = require('../src/lib/reputation');
    await recalculateWorkerReputation(workerId);

    // 6. Verify Reputation Record
    const rep = await prisma.workerReputation.findUnique({
      where: { workerId }
    });

    expect(rep).toBeDefined();
    expect(rep!.completedJobs).toBe(1);
    expect(rep!.avgRating).toBe(4); // 4.0 from the single Employer->Worker review
    expect(rep!.reliabilityScore).toBe(100);
  });
});
