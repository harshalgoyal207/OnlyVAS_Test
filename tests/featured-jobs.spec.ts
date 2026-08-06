import { test, expect } from '@playwright/test';
import { prisma } from '../src/lib/prisma';
import { NextRequest } from 'next/server';
import { POST as featureJob } from '../src/app/api/jobs/[id]/feature/route';
import { GET as getJobBoard } from '../src/app/api/jobs/route';
import { GET as expireFeaturedJobs } from '../src/app/api/cron/featured-expiry/route';
import * as auth from '../src/lib/auth';

test.describe('Featured Jobs', () => {
  let employerId = 'test-employer-featured';
  let agencyId = 'test-agency-featured';
  let jobId = 'test-job-featured';
  let otherJobId = 'test-job-normal';

  test.beforeAll(async () => {
    await prisma.user.upsert({
      where: { email: 'employer-featured@test.com' },
      update: { id: employerId, role: 'EMPLOYER' },
      create: { id: employerId, email: 'employer-featured@test.com', role: 'EMPLOYER', fullName: 'Emp Featured' },
    });

    await prisma.agency.upsert({
      where: { id: agencyId },
      update: { name: 'Featured Agency' },
      create: { id: agencyId, name: 'Featured Agency', verificationStatus: 'VERIFIED' },
    });

    await prisma.agencyMember.create({
      data: { userId: employerId, agencyId, role: 'OWNER' }
    });

    // Create a normal job and a job to be featured
    await prisma.job.upsert({
      where: { id: otherJobId },
      update: { status: 'PUBLISHED' },
      create: {
        id: otherJobId,
        title: 'Normal Job',
        description: 'Normal Description',
        salary: '$10/hr',
        role: 'Assistant',
        timezone: 'EST',
        employmentType: 'FULL_TIME',
        agencyId,
        employerId,
        status: 'PUBLISHED'
      }
    });

    await prisma.job.upsert({
      where: { id: jobId },
      update: { status: 'PUBLISHED' },
      create: {
        id: jobId,
        title: 'Future Featured Job',
        description: 'Will be featured',
        salary: '$20/hr',
        role: 'Manager',
        timezone: 'EST',
        employmentType: 'FULL_TIME',
        agencyId,
        employerId,
        status: 'PUBLISHED'
      }
    });
  });

  test.afterAll(async () => {
    await prisma.featuredJob.deleteMany({ where: { agencyId } });
    await prisma.job.deleteMany({ where: { agencyId } });
    await prisma.agencyMember.deleteMany({ where: { agencyId } });
    await prisma.agency.deleteMany({ where: { id: agencyId } });
    await prisma.user.deleteMany({ where: { id: employerId } });
  });

  function mockUser(id: string, role: string) {
    // @ts-ignore
    auth.auth = async () => ({ user: { id, role, name: 'Test User' } });
  }

  test('POST /api/jobs/[id]/feature initiates checkout', async () => {
    mockUser(employerId, 'EMPLOYER');
    const req = new NextRequest(`http://localhost/api/jobs/${jobId}/feature`, {
      method: 'POST',
      body: JSON.stringify({ tier: 'STANDARD', durationDays: 7 })
    });
    
    const res = await featureJob(req, { params: { id: jobId } });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.url).toContain('checkout.stripe.com');

    // Check DB for pending featured job
    const fj = await prisma.featuredJob.findFirst({ where: { jobId } });
    expect(fj).toBeDefined();
    expect(fj?.paymentStatus).toBe('PENDING');
    expect(fj?.active).toBe(false);
  });

  test('Job Board correctly prioritizes active featured jobs', async () => {
    // Manually activate it to simulate Stripe webhook
    await prisma.featuredJob.update({
      where: { jobId },
      data: {
        active: true,
        paymentStatus: 'PAID',
        startAt: new Date(),
        endAt: new Date(Date.now() + 86400000) // +1 day
      }
    });

    // Fetch Job Board
    const req = new NextRequest('http://localhost/api/jobs');
    const res = await getJobBoard(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    
    // The featured job should be returned, and ideally first
    expect(data.data.length).toBeGreaterThanOrEqual(2);
    
    // Find index of both jobs
    const featuredIdx = data.data.findIndex((j: any) => j.id === jobId);
    const normalIdx = data.data.findIndex((j: any) => j.id === otherJobId);
    
    // Even if normal job was created AFTER featured job, featured job should be first 
    // (due to orderBy featuredJob.active desc)
    expect(featuredIdx).toBeLessThan(normalIdx);
    
    // The returned data should include featuredJob relation
    expect(data.data[featuredIdx].featuredJob).toBeDefined();
    expect(data.data[featuredIdx].featuredJob.active).toBe(true);
  });

  test('Expiry cron deactivates expired featured jobs', async () => {
    // Simulate expired job
    await prisma.featuredJob.update({
      where: { jobId },
      data: { endAt: new Date(Date.now() - 86400000) } // -1 day
    });

    const res = await expireFeaturedJobs();
    expect(res.status).toBe(200);

    // Check if deactivated
    const fj = await prisma.featuredJob.findUnique({ where: { jobId } });
    expect(fj?.active).toBe(false);

    // Fetch Job Board again
    const req2 = new NextRequest('http://localhost/api/jobs');
    const res2 = await getJobBoard(req2);
    const data2 = await res2.json();
    
    // Now it should NOT have an active featured job included
    const idx = data2.data.findIndex((j: any) => j.id === jobId);
    expect(data2.data[idx].featuredJob).toBeNull();
  });
});
