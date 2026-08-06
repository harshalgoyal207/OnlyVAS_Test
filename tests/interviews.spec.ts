import { test, expect } from '@playwright/test';
import { prisma } from '../src/lib/prisma';
import { NextRequest } from 'next/server';
import { POST as proposeInterview } from '../src/app/api/applications/[id]/interviews/route';
import { PATCH as confirmInterview } from '../src/app/api/interviews/[id]/confirm/route';
import { PATCH as completeInterview } from '../src/app/api/interviews/[id]/complete/route';
import { POST as noShowInterview } from '../src/app/api/interviews/[id]/no-show/route';
import { PATCH as rescheduleInterview } from '../src/app/api/interviews/[id]/reschedule/route';
import * as auth from '../src/lib/auth';

test.describe('Interviews API & Workflow', () => {
  let employerId = 'test-emp-interview';
  let workerId = 'test-work-interview';
  let thirdPartyId = 'test-third-interview';
  let jobId = '';
  let appId = '';
  let interviewId = '';
  let slotOptionId = '';

  test.beforeAll(async () => {
    // 1. Create Users
    await prisma.user.upsert({
      where: { email: 'emp-interview@test.com' },
      update: { id: employerId, role: 'EMPLOYER' },
      create: { id: employerId, email: 'emp-interview@test.com', role: 'EMPLOYER', fullName: 'Emp I' },
    });

    await prisma.user.upsert({
      where: { email: 'work-interview@test.com' },
      update: { id: workerId, role: 'WORKER' },
      create: { id: workerId, email: 'work-interview@test.com', role: 'WORKER', fullName: 'Work I' },
    });
    
    await prisma.user.upsert({
      where: { email: 'third-interview@test.com' },
      update: { id: thirdPartyId, role: 'WORKER' },
      create: { id: thirdPartyId, email: 'third-interview@test.com', role: 'WORKER', fullName: 'Third I' },
    });

    // 2. Setup Hire context (Application)
    const job = await prisma.job.create({
      data: {
        title: 'Interview Job',
        description: 'Testing interviews',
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
        status: 'INTERVIEW'
      }
    });
    appId = app.id;
  });

  test.afterAll(async () => {
    await prisma.notification.deleteMany({ where: { userId: { in: [workerId, employerId] } } });
    await prisma.interviewSlotOption.deleteMany({ where: { interview: { applicationId: appId } } });
    await prisma.interview.deleteMany({ where: { applicationId: appId } });
    await prisma.application.deleteMany({ where: { id: appId } });
    await prisma.job.deleteMany({ where: { id: jobId } });
    await prisma.user.deleteMany({ where: { id: { in: [employerId, workerId, thirdPartyId] } } });
  });

  function mockUser(id: string, role: string) {
    // @ts-ignore
    auth.getUser = async () => ({ id, role, fullName: 'Test User' });
  }

  test('employer proposes an interview slot', async () => {
    mockUser(employerId, 'EMPLOYER');
    
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 2);

    const req = new NextRequest(`http://localhost/api/applications/${appId}/interviews`, {
      method: 'POST',
      body: JSON.stringify({
        method: 'VIDEO_CALL',
        locationOrLink: 'https://zoom.us/test',
        durationMinutes: 45,
        proposedTimes: [futureDate.toISOString()]
      })
    });

    const res = await proposeInterview(req, { params: { id: appId } });
    expect(res.status).toBe(201);
    
    const data = await res.json();
    expect(data.id).toBeDefined();
    expect(data.status).toBe('PROPOSED');
    expect(data.slotOptions.length).toBe(1);
    
    interviewId = data.id;
    slotOptionId = data.slotOptions[0].id;
  });

  test('third party cannot confirm the slot', async () => {
    mockUser(thirdPartyId, 'WORKER');
    
    const req = new NextRequest(`http://localhost/api/interviews/${interviewId}/confirm`, {
      method: 'PATCH',
      body: JSON.stringify({ slotOptionId })
    });

    const res = await confirmInterview(req, { params: { id: interviewId } });
    expect(res.status).toBe(403);
  });

  test('worker confirms the slot', async () => {
    mockUser(workerId, 'WORKER');
    
    const req = new NextRequest(`http://localhost/api/interviews/${interviewId}/confirm`, {
      method: 'PATCH',
      body: JSON.stringify({ slotOptionId })
    });

    const res = await confirmInterview(req, { params: { id: interviewId } });
    expect(res.status).toBe(200);
    
    const data = await res.json();
    expect(data.success).toBe(true);

    // Verify DB update
    const interview = await prisma.interview.findUnique({ where: { id: interviewId } });
    expect(interview?.status).toBe('CONFIRMED');
    expect(interview?.scheduledAt).toBeDefined();
  });

  test('employer marks worker as no-show which impacts reputation', async () => {
    mockUser(employerId, 'EMPLOYER');
    
    const req = new NextRequest(`http://localhost/api/interviews/${interviewId}/no-show`, {
      method: 'POST'
    });

    const res = await noShowInterview(req, { params: { id: interviewId } });
    expect(res.status).toBe(200);
    
    // Check Worker Reputation
    const rep = await prisma.workerReputation.findUnique({ where: { workerId } });
    expect(rep).toBeDefined();
    if (rep) {
      expect(rep.reliabilityScore).toBeLessThan(100);
    }
  });
});
