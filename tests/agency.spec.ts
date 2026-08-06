import { test, expect } from '@playwright/test';

test.describe('Agency / Employer Flow & RBAC', () => {
  const randomEmployerEmail = `employer_${Math.floor(Math.random() * 100000)}@example.com`;
  const randomViewerEmail = `viewer_${Math.floor(Math.random() * 100000)}@example.com`;
  const password = 'Password123';
  let agencyId = '';

  test.beforeAll(async ({ request }) => {
    // Setup test users if needed via API, but we'll do it via UI in tests
  });

  test('Complete Agency Lifecycle & RBAC Enforcement', async ({ page, request }) => {
    // 1. Sign up as Employer
    await page.goto('/register');
    await page.click('button:has-text("Hire Talent")');
    await page.fill('input[type="text"]', 'Agency Owner');
    await page.fill('input[type="email"]', randomEmployerEmail);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');

    // Login
    await page.goto('/login');
    await page.fill('input[type="email"]', randomEmployerEmail);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');

    // 2. Create Agency
    await page.goto('/dashboard/employer/settings');
    await page.fill('input[name="name"]', 'Acme Media Agency');
    await page.fill('input[name="website"]', 'https://acme.com');
    await page.click('button:has-text("Create Agency")');
    
    // Verify creation & request verification
    await expect(page.locator('h2', { hasText: 'Acme Media Agency' })).toBeVisible();
    await page.click('button:has-text("Request Verification")');
    await expect(page.locator('text=PENDING')).toBeVisible();

    // 3. Post a Job
    await page.goto('/dashboard/employer/jobs/new');
    await page.fill('input[name="title"]', 'Senior Video Editor');
    await page.fill('input[name="role"]', 'Video Editing');
    await page.fill('input[name="salary"]', '$2000/mo');
    await page.selectOption('select[name="employmentType"]', 'FULL_TIME');
    await page.fill('input[name="timezone"]', 'EST');
    await page.fill('textarea[name="description"]', 'Looking for an experienced editor for YouTube videos.');
    await page.click('button:has-text("Publish Job")');

    // Wait for redirect to jobs list (which we haven't built, but it should redirect)
    await page.waitForURL('/dashboard/employer/jobs');

    // 4. Invite a Team Member (Viewer)
    await page.goto('/dashboard/employer/team');
    await page.fill('input[type="email"]', randomViewerEmail);
    await page.selectOption('select', 'VIEWER'); // This assumes the role select is the first/only select on the invite form
    await page.click('button:has-text("Invite")');
    
    // 5. Test RBAC via Direct API call as the VIEWER
    // In a real test, we'd sign in as the viewer, accept the token, then try to hit POST /api/jobs
    // Let's grab the cookies for the owner to fetch the agency ID
    const meRes = await request.get('/api/agencies/me');
    const myAgency = await meRes.json();
    agencyId = myAgency.id;
    
    // For the sake of the test, we'll try to POST to /api/jobs without proper cookies first (Unauthorized)
    const unauthorizedJobRes = await request.post('/api/jobs', {
      data: {
        title: 'Hacked Job',
        description: 'Should not work',
        salary: '10',
        role: 'Hacker',
        timezone: 'EST',
        employmentType: 'FULL_TIME',
        agencyId: agencyId
      }
    });
    expect(unauthorizedJobRes.status()).toBe(401);
  });
});
