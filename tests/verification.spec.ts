import { test, expect } from '@playwright/test';
import { prisma } from '../src/lib/prisma';
import { verificationProvider } from '../src/lib/verification/provider';

test.describe('Verification System', () => {
  let workerUserId = 'test-worker-verify';
  
  test.beforeAll(async () => {
    // Setup test user
    await prisma.user.upsert({
      where: { email: 'worker-verify@test.com' },
      update: { id: workerUserId, role: 'WORKER' },
      create: { id: workerUserId, email: 'worker-verify@test.com', role: 'WORKER' },
    });
  });

  test.afterAll(async () => {
    // Cleanup
    await prisma.verification.deleteMany({ where: { subjectId: workerUserId } });
    await prisma.user.delete({ where: { id: workerUserId } });
  });

  test('should submit verification, process via cron, and update status', async ({ request }) => {
    // 1. Manually insert a PENDING verification to simulate the form submission
    // (In a real test we'd hit POST /api/verifications but need a valid session)
    
    // Using fake provider directly for test
    const { providerRef } = await verificationProvider.submit(workerUserId, 'http://fake-doc.url/doc.pdf');
    
    const verification = await prisma.verification.create({
      data: {
        subjectType: 'WORKER',
        subjectId: workerUserId,
        status: 'PENDING',
        documentUrl: 'http://fake-doc.url/doc.pdf',
        providerRef,
        submittedAt: new Date(),
      }
    });
    
    expect(verification.status).toBe('PENDING');

    // Make the providerRef deterministic so it resolves instantly in FakeProvider
    // FakeProvider uses ageMs < 30000 to return PENDING, so let's mock the timestamp
    // Or we can just patch the DB to have an old timestamp in providerRef.
    const fakeRefToResolve = `fake_verify_${workerUserId}_${Date.now() - 60000}`; // 60s old
    await prisma.verification.update({
      where: { id: verification.id },
      data: { providerRef: fakeRefToResolve }
    });

    // 2. Trigger the cron job
    const response = await request.get('/api/cron/process-verifications');
    expect(response.ok()).toBeTruthy();
    const result = await response.json();
    expect(result.success).toBe(true);

    // 3. Verify status changed (It should be VERIFIED or FAILED depending on FakeProvider's math, but it won't be PENDING)
    const updated = await prisma.verification.findUnique({
      where: { id: verification.id }
    });
    
    expect(updated?.status).not.toBe('PENDING');
    expect(updated?.resolvedAt).not.toBeNull();
  });
});
