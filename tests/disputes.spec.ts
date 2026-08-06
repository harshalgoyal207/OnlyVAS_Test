import { test, expect } from '@playwright/test';
import { prisma } from '../src/lib/prisma';
import { NextRequest } from 'next/server';
import { POST as createDispute } from '../src/app/api/disputes/route';
import { POST as postMessage, GET as getMessages } from '../src/app/api/disputes/[id]/messages/route';
import { PATCH as resolveDispute } from '../src/app/api/admin/disputes/[id]/resolve/route';
import * as auth from '../src/lib/auth';

test.describe('Disputes API & Workflow', () => {
  let employerId = 'test-emp-dispute';
  let workerId = 'test-work-dispute';
  let thirdPartyId = 'test-third-dispute';
  let adminId = 'test-admin-dispute';
  let jobId = '';
  let appId = '';
  let hireId = '';
  let disputeId = '';

  test.beforeAll(async () => {
    // 1. Create Users
    await prisma.user.upsert({
      where: { email: 'emp-dispute@test.com' },
      update: { id: employerId, role: 'EMPLOYER' },
      create: { id: employerId, email: 'emp-dispute@test.com', role: 'EMPLOYER', fullName: 'Emp D' },
    });

    await prisma.user.upsert({
      where: { email: 'work-dispute@test.com' },
      update: { id: workerId, role: 'WORKER' },
      create: { id: workerId, email: 'work-dispute@test.com', role: 'WORKER', fullName: 'Work D' },
    });
    
    await prisma.user.upsert({
      where: { email: 'third-dispute@test.com' },
      update: { id: thirdPartyId, role: 'WORKER' },
      create: { id: thirdPartyId, email: 'third-dispute@test.com', role: 'WORKER', fullName: 'Third D' },
    });

    await prisma.user.upsert({
      where: { email: 'admin-dispute@test.com' },
      update: { id: adminId, role: 'ADMIN' },
      create: { id: adminId, email: 'admin-dispute@test.com', role: 'ADMIN', fullName: 'Admin D' },
    });

    // 2. Setup Hire
    const job = await prisma.job.create({
      data: {
        title: 'Dispute Job',
        description: 'Testing disputes',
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
        status: 'HIRED'
      }
    });
    appId = app.id;

    const hire = await prisma.hire.create({
      data: {
        applicationId: appId,
        workerId,
        employerId,
        status: 'ACTIVE'
      }
    });
    hireId = hire.id;
  });

  test.afterAll(async () => {
    await prisma.auditLog.deleteMany({ where: { targetId: disputeId } });
    await prisma.notification.deleteMany({ where: { userId: { in: [workerId, employerId] } } });
    await prisma.disputeMessage.deleteMany({ where: { disputeId } });
    await prisma.dispute.deleteMany({ where: { hireId } });
    await prisma.hire.deleteMany({ where: { id: hireId } });
    await prisma.application.deleteMany({ where: { id: appId } });
    await prisma.job.deleteMany({ where: { id: jobId } });
    await prisma.user.deleteMany({ where: { id: { in: [employerId, workerId, thirdPartyId, adminId] } } });
  });

  // Helper to mock getUser()
  function mockUser(id: string, role: string) {
    // @ts-ignore
    auth.getUser = async () => ({ id, role, fullName: 'Test User' });
  }

  test('should allow employer to file a dispute against the worker', async () => {
    mockUser(employerId, 'EMPLOYER');
    
    const req = new NextRequest('http://localhost/api/disputes', {
      method: 'POST',
      body: JSON.stringify({
        category: 'NOSHOW',
        description: 'Worker did not show up for the shift.',
        hireId
      })
    });

    const res = await createDispute(req);
    expect(res.status).toBe(201);
    
    const data = await res.json();
    expect(data.id).toBeDefined();
    expect(data.againstId).toBe(workerId); // Auto-determined from hire
    expect(data.filedById).toBe(employerId);
    
    disputeId = data.id;
  });

  test('should reject a third party from viewing messages', async () => {
    mockUser(thirdPartyId, 'WORKER');
    
    const req = new NextRequest(`http://localhost/api/disputes/${disputeId}/messages`);
    const res = await getMessages(req, { params: { id: disputeId } });
    
    expect(res.status).toBe(403);
  });

  test('should allow worker to post a message', async () => {
    mockUser(workerId, 'WORKER');
    
    const req = new NextRequest(`http://localhost/api/disputes/${disputeId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content: 'I had an internet outage.' })
    });

    const res = await postMessage(req, { params: { id: disputeId } });
    expect(res.status).toBe(201);
    
    const data = await res.json();
    expect(data.content).toBe('I had an internet outage.');
  });
  
  test('should allow admin to resolve the dispute and recalculate scores', async () => {
    mockUser(adminId, 'ADMIN');
    
    const req = new NextRequest(`http://localhost/api/admin/disputes/${disputeId}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'RESOLVED', resolution: 'Worker penalized for no-show.' })
    });

    const res = await resolveDispute(req, { params: { id: disputeId } });
    expect(res.status).toBe(200);
    
    const data = await res.json();
    expect(data.status).toBe('RESOLVED');
    expect(data.resolution).toBe('Worker penalized for no-show.');
    
    // Check AuditLog
    const log = await prisma.auditLog.findFirst({
      where: { targetId: disputeId }
    });
    expect(log).toBeDefined();
    expect(log?.action).toBe('RESOLVE_DISPUTE_RESOLVED');
    
    // Check Worker Reputation penalty
    const rep = await prisma.workerReputation.findUnique({
      where: { workerId }
    });
    // noShows should be counted since it was RESOLVED, dropping reliabilityScore by 10 points
    expect(rep).toBeDefined();
    expect(rep!.reliabilityScore).toBeLessThan(100);
  });
});
