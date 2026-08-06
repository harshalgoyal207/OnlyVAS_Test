import { test, expect } from '@playwright/test';
import { prisma } from '../src/lib/prisma';
import { NextRequest } from 'next/server';
import { recalculateCareerLevel } from '../src/lib/career';
import { GET as runDailyAnalytics } from '../src/app/api/cron/daily-analytics/route';
import { GET as getAdminAnalytics } from '../src/app/api/admin/analytics/route';
import * as auth from '../src/lib/auth';

test.describe('Analytics & Career Progression', () => {
  let workerId = 'test-worker-career';
  
  test.beforeAll(async () => {
    await prisma.user.upsert({
      where: { email: 'worker-career@test.com' },
      update: { id: workerId, role: 'WORKER' },
      create: { id: workerId, email: 'worker-career@test.com', role: 'WORKER', fullName: 'Worker Career' },
    });

    await prisma.workerReputation.create({
      data: {
        workerId,
        completedJobs: 0,
        avgRating: 0,
        avgAssessmentScore: 0,
        reliabilityScore: 100,
        noShows: 0,
        attendanceRate: 100,
        careerLevel: 'NEW'
      }
    });
  });

  test.afterAll(async () => {
    await prisma.careerMilestone.deleteMany({ where: { workerId } });
    await prisma.notification.deleteMany({ where: { userId: workerId } });
    await prisma.workerBadge.deleteMany({ where: { userId: workerId } });
    await prisma.workerReputation.deleteMany({ where: { workerId } });
    await prisma.user.deleteMany({ where: { id: workerId } });
    
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    await prisma.analyticsSnapshot.deleteMany({ where: { date: today } });
  });

  function mockUser(id: string, role: string) {
    // @ts-ignore
    auth.getUser = async () => ({ id, role, fullName: 'Test User' });
  }

  test('recalculateCareerLevel correctly applies thresholds and emits milestones', async () => {
    // Should still be NEW
    await recalculateCareerLevel(workerId);
    let rep = await prisma.workerReputation.findUnique({ where: { workerId } });
    expect(rep?.careerLevel).toBe('NEW');

    // Upgrade to JUNIOR: 1 job, 4.0 rating
    await prisma.workerReputation.update({
      where: { workerId },
      data: { completedJobs: 1, avgRating: 4.0 }
    });
    
    await recalculateCareerLevel(workerId);
    rep = await prisma.workerReputation.findUnique({ where: { workerId } });
    expect(rep?.careerLevel).toBe('JUNIOR');
    
    // Check for milestone
    const milestones = await prisma.careerMilestone.findMany({ where: { workerId } });
    expect(milestones.length).toBe(1);
    expect(milestones[0].description).toContain('JUNIOR');

    // Upgrade to MID: 5 jobs, 4.5 rating, 1 badge
    await prisma.workerReputation.update({
      where: { workerId },
      data: { completedJobs: 5, avgRating: 4.5 }
    });
    // Add badge
    await prisma.workerBadge.create({
      data: { userId: workerId, topic: 'English', score: 90, badge: 'SILVER' }
    });
    
    await recalculateCareerLevel(workerId);
    rep = await prisma.workerReputation.findUnique({ where: { workerId } });
    expect(rep?.careerLevel).toBe('MID');
    
    // Check for notification
    const notifs = await prisma.notification.findMany({ where: { userId: workerId } });
    expect(notifs.length).toBe(2); // One for JUNIOR, one for MID
  });

  test('Daily analytics cron creates an AnalyticsSnapshot', async () => {
    const res = await runDailyAnalytics();
    expect(res.status).toBe(200);

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const snapshot = await prisma.analyticsSnapshot.findUnique({
      where: { date: today }
    });
    expect(snapshot).toBeDefined();
    expect(snapshot?.totalUsers).toBeGreaterThan(0);
  });

  test('Admin analytics returns trend data', async () => {
    mockUser('admin1', 'ADMIN');
    const req = new NextRequest('http://localhost/api/admin/analytics?days=7');
    const res = await getAdminAnalytics(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.snapshots).toBeDefined();
    expect(data.snapshots.length).toBeGreaterThan(0);
    expect(data.breakdowns.applicationsByStatus).toBeDefined();
  });
});
