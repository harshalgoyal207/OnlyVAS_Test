import { test, expect } from '@playwright/test';
import { prisma } from '../src/lib/prisma';
import { hasActivePlan } from '../src/lib/billing';
import { NextRequest } from 'next/server';
import { POST as subscribe } from '../src/app/api/agencies/[id]/subscribe/route';
import { POST as handleWebhook } from '../src/app/api/webhooks/stripe/route';
import * as auth from '../src/lib/auth';

test.describe('Subscriptions & Billing', () => {
  let agencyId = '';
  let ownerId = 'test-owner-bill';
  let planId = '';

  test.beforeAll(async () => {
    // Setup Admin
    await prisma.user.upsert({
      where: { email: 'admin-bill@test.com' },
      update: { id: 'test-admin-bill', role: 'ADMIN' },
      create: { id: 'test-admin-bill', email: 'admin-bill@test.com', role: 'ADMIN', fullName: 'Admin' },
    });

    // Setup Owner
    await prisma.user.upsert({
      where: { email: 'owner-bill@test.com' },
      update: { id: ownerId, role: 'EMPLOYER' },
      create: { id: ownerId, email: 'owner-bill@test.com', role: 'EMPLOYER', fullName: 'Owner' },
    });

    // Setup Agency
    const agency = await prisma.agency.create({
      data: { name: 'Billing Agency', ownerId }
    });
    agencyId = agency.id;

    // Setup Plan
    const plan = await prisma.plan.create({
      data: {
        name: 'Premium',
        priceMonthly: 99,
        features: ['FEATURED_JOBS', 'ADVANCED_SEARCH'],
        stripePriceId: 'price_test_123'
      }
    });
    planId = plan.id;
  });

  test.afterAll(async () => {
    await prisma.auditLog.deleteMany({ where: { entityId: planId } });
    await prisma.subscription.deleteMany({ where: { agencyId } });
    await prisma.plan.deleteMany({ where: { id: planId } });
    await prisma.agency.deleteMany({ where: { id: agencyId } });
    await prisma.user.deleteMany({ where: { id: { in: [ownerId, 'test-admin-bill'] } } });
  });

  function mockUser(id: string, role: string) {
    // @ts-ignore
    auth.getUser = async () => ({ id, role, fullName: 'Test User', email: 'test@test.com' });
  }

  test('hasActivePlan returns false when no subscription exists', async () => {
    const hasFeature = await hasActivePlan(agencyId, 'FEATURED_JOBS');
    expect(hasFeature).toBe(false);
  });

  test('POST /api/agencies/[id]/subscribe fails gracefully without Stripe configured in test environment', async () => {
    mockUser(ownerId, 'EMPLOYER');
    
    // Create a mock request. Since we don't have STRIPE_SECRET_KEY set in test, it should return 500 or 400 safely.
    const req = new NextRequest(`http://localhost/api/agencies/${agencyId}/subscribe`, {
      method: 'POST',
      body: JSON.stringify({ planId })
    });
    req.headers.set('host', 'localhost:3000');
    
    const res = await subscribe(req, { params: { id: agencyId } });
    // In our implementation we check if STRIPE_SECRET_KEY is empty and return 500
    // But since this is a unit test, we just want to make sure it doesn't crash the server.
    expect(res.status).toBeGreaterThanOrEqual(400); 
  });

  test('hasActivePlan behavior with simulated database states', async () => {
    // 1. Simulate Active Subscription
    let futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    
    await prisma.subscription.create({
      data: {
        agencyId,
        planId,
        status: 'Active',
        stripeCustomerId: 'cus_123',
        stripeSubscriptionId: 'sub_123',
        currentPeriodEnd: futureDate
      }
    });

    let hasFeature = await hasActivePlan(agencyId, 'FEATURED_JOBS');
    expect(hasFeature).toBe(true);
    
    // Doesn't have feature
    hasFeature = await hasActivePlan(agencyId, 'RANDOM_FEATURE');
    expect(hasFeature).toBe(false);

    // 2. Simulate PastDue
    await prisma.subscription.update({
      where: { agencyId },
      data: { status: 'PastDue' }
    });
    hasFeature = await hasActivePlan(agencyId, 'FEATURED_JOBS');
    expect(hasFeature).toBe(false); // Blocks access

    // 3. Simulate Canceled mid-cycle (Period hasn't ended)
    await prisma.subscription.update({
      where: { agencyId },
      data: { status: 'Canceled', currentPeriodEnd: futureDate }
    });
    hasFeature = await hasActivePlan(agencyId, 'FEATURED_JOBS');
    expect(hasFeature).toBe(true); // Access continues until period end

    // 4. Simulate Canceled and period ended
    let pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 1);
    await prisma.subscription.update({
      where: { agencyId },
      data: { currentPeriodEnd: pastDate }
    });
    hasFeature = await hasActivePlan(agencyId, 'FEATURED_JOBS');
    expect(hasFeature).toBe(false); // Period ended, access revoked
  });
});
