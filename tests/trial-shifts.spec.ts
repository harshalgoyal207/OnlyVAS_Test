import { test, expect } from '@playwright/test';
import { prisma } from '../src/lib/prisma';
import { NextRequest } from 'next/server';
import { POST as proposeTrial } from '../src/app/api/applications/[id]/trial-shifts/route';
import { PATCH as acceptTrial } from '../src/app/api/trial-shifts/[id]/accept/route';
import { PATCH as declineTrial } from '../src/app/api/trial-shifts/[id]/decline/route';
import { POST as checkInTrial } from '../src/app/api/trial-shifts/[id]/check-in/route';
import { POST as checkOutTrial } from '../src/app/api/trial-shifts/[id]/check-out/route';
import { PATCH as approveTrial } from '../src/app/api/trial-shifts/[id]/approve/route';
import * as auth from '../src/lib/auth';

test.describe('Trial Shifts API & Workflow', () => {
  let employerId = 'test-emp-trial';
  let workerId = 'test-work-trial';
  let thirdPartyId = 'test-third-trial';
  let jobId = '';
  let appId = '';
  let trialShiftId = '';

  test.beforeAll(async () => {
    // 1. Create Users
    await prisma.user.upsert({
      where: { email: 'emp-trial@test.com' },
      update: { id: employerId, role: 'EMPLOYER' },
      create: { id: employerId, email: 'emp-trial@test.com', role: 'EMPLOYER', fullName: 'Emp T' },
    });

    await prisma.user.upsert({
      where: { email: 'work-trial@test.com' },
      update: { id: workerId, role: 'WORKER' },
      create: { id: workerId, email: 'work-trial@test.com', role: 'WORKER', fullName: 'Work T' },
    });
    
    await prisma.user.upsert({
      where: { email: 'third-trial@test.com' },
      update: { id: thirdPartyId, role: 'WORKER' },
      create: { id: thirdPartyId, email: 'third-trial@test.com', role: 'WORKER', fullName: 'Third T' },
    });

    // 2. Setup Hire context (Application)
    const job = await prisma.job.create({
      data: {
        title: 'Trial Job',
        description: 'Testing trials',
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
        status: 'TRIAL_SHIFT'
      }
    });
    appId = app.id;
  });

  test.afterAll(async () => {
    await prisma.notification.deleteMany({ where: { userId: { in: [workerId, employerId] } } });
    await prisma.trialShift.deleteMany({ where: { applicationId: appId } });
    await prisma.applicationStatusLog.deleteMany({ where: { applicationId: appId } });
    await prisma.application.deleteMany({ where: { id: appId } });
    await prisma.job.deleteMany({ where: { id: jobId } });
    await prisma.user.deleteMany({ where: { id: { in: [employerId, workerId, thirdPartyId] } } });
  });

  function mockUser(id: string, role: string) {
    // @ts-ignore
    auth.getUser = async () => ({ id, role, fullName: 'Test User' });
  }

  test('employer proposes a trial shift', async () => {
    mockUser(employerId, 'EMPLOYER');
    
    const start = new Date();
    start.setDate(start.getDate() + 1);
    const end = new Date(start);
    end.setHours(end.getHours() + 4);

    const req = new NextRequest(`http://localhost/api/applications/${appId}/trial-shifts`, {
      method: 'POST',
      body: JSON.stringify({
        scheduledStart: start.toISOString(),
        scheduledEnd: end.toISOString(),
        paymentAmount: 50,
        notes: 'Test trial'
      })
    });

    const res = await proposeTrial(req, { params: { id: appId } });
    expect(res.status).toBe(201);
    
    const data = await res.json();
    expect(data.trialShift.id).toBeDefined();
    expect(data.trialShift.status).toBe('PROPOSED');
    expect(data.trialShift.paymentStatus).toBe('NOT_APPLICABLE');
    
    trialShiftId = data.trialShift.id;
  });

  test('third party cannot accept the trial shift', async () => {
    mockUser(thirdPartyId, 'WORKER');
    
    const req = new NextRequest(`http://localhost/api/trial-shifts/${trialShiftId}/accept`, { method: 'PATCH' });
    const res = await acceptTrial(req, { params: { id: trialShiftId } });
    expect(res.status).toBe(403);
  });

  test('worker accepts the trial shift', async () => {
    mockUser(workerId, 'WORKER');
    
    const req = new NextRequest(`http://localhost/api/trial-shifts/${trialShiftId}/accept`, { method: 'PATCH' });
    const res = await acceptTrial(req, { params: { id: trialShiftId } });
    expect(res.status).toBe(200);
    
    const data = await res.json();
    expect(data.trialShift.status).toBe('ACCEPTED');
  });

  test('worker cannot decline an already accepted shift', async () => {
    mockUser(workerId, 'WORKER');
    
    const req = new NextRequest(`http://localhost/api/trial-shifts/${trialShiftId}/decline`, { method: 'PATCH' });
    const res = await declineTrial(req, { params: { id: trialShiftId } });
    expect(res.status).toBe(400); // 400 Bad Request
  });

  test('worker cannot check-out before check-in', async () => {
    mockUser(workerId, 'WORKER');
    
    const req = new NextRequest(`http://localhost/api/trial-shifts/${trialShiftId}/check-out`, { method: 'POST' });
    const res = await checkOutTrial(req, { params: { id: trialShiftId } });
    expect(res.status).toBe(400);
  });

  test('worker checks in', async () => {
    mockUser(workerId, 'WORKER');
    
    const req = new NextRequest(`http://localhost/api/trial-shifts/${trialShiftId}/check-in`, { method: 'POST' });
    const res = await checkInTrial(req, { params: { id: trialShiftId } });
    expect(res.status).toBe(200);
    
    const data = await res.json();
    expect(data.trialShift.status).toBe('CHECKED_IN');
    expect(data.trialShift.checkInAt).toBeDefined();
  });

  test('employer cannot approve before check-out', async () => {
    mockUser(employerId, 'EMPLOYER');
    
    const req = new NextRequest(`http://localhost/api/trial-shifts/${trialShiftId}/approve`, { method: 'PATCH' });
    const res = await approveTrial(req, { params: { id: trialShiftId } });
    expect(res.status).toBe(400);
  });

  test('worker checks out', async () => {
    mockUser(workerId, 'WORKER');
    
    const req = new NextRequest(`http://localhost/api/trial-shifts/${trialShiftId}/check-out`, { method: 'POST' });
    const res = await checkOutTrial(req, { params: { id: trialShiftId } });
    expect(res.status).toBe(200);
    
    const data = await res.json();
    expect(data.trialShift.status).toBe('CHECKED_OUT');
    expect(data.trialShift.checkOutAt).toBeDefined();
  });

  test('employer approves and simulated payment triggers', async () => {
    mockUser(employerId, 'EMPLOYER');
    
    const req = new NextRequest(`http://localhost/api/trial-shifts/${trialShiftId}/approve`, { method: 'PATCH' });
    const res = await approveTrial(req, { params: { id: trialShiftId } });
    expect(res.status).toBe(200);
    
    const data = await res.json();
    expect(data.trialShift.status).toBe('APPROVED');
    expect(data.trialShift.paymentStatus).toBe('PENDING'); // FakePaymentProvider instantly returns PENDING
  });
});
