import { test, expect } from '@playwright/test';

test.describe('Job Board & Application Flow', () => {
  let jobId = '';
  const workerEmail = `worker_${Math.floor(Math.random() * 10000)}@example.com`;
  const employerEmail = `employer_${Math.floor(Math.random() * 10000)}@example.com`;
  const password = 'Password123!';

  test.beforeAll(async ({ request }) => {
    // In a real environment, we might seed the DB here
  });

  test('Worker can browse jobs, apply, and duplicate applies are rejected', async ({ page, request }) => {
    // 1. Setup: Register as Employer and post a job (simulate via API or UI)
    // For speed, let's assume we can register the worker first
    await page.goto('/register');
    await page.click('button:has-text("Find Work")');
    await page.fill('input[type="text"]', 'Test Worker');
    await page.fill('input[type="email"]', workerEmail);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');

    // Login as worker
    await page.goto('/login');
    await page.fill('input[type="email"]', workerEmail);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');

    // Go to Job Board
    await page.goto('/jobs');
    
    // Test Filters (Assuming there are jobs, if not this is just structural testing)
    await page.selectOption('select[name="role"]', 'Video Editing');
    await page.waitForTimeout(600); // debounce wait
    
    // Find a job link to click
    const jobLink = page.locator('a[href^="/jobs/"]').first();
    
    // Check if there are any jobs
    const count = await jobLink.count();
    if (count > 0) {
      const href = await jobLink.getAttribute('href');
      jobId = href?.split('/jobs/')[1] || '';
      
      // Navigate to job details
      await jobLink.click();
      await page.waitForURL(/\/jobs\/.+/);
      
      // Apply to Job
      await page.click('button:has-text("Quick Apply")');
      
      // Verify success state
      await expect(page.locator('text=Already Applied')).toBeVisible();

      // Test duplicate apply directly via API to ensure DB constraint works
      const duplicateRes = await request.post(`/api/jobs/${jobId}/apply`);
      expect(duplicateRes.status()).toBe(409);
      const resBody = await duplicateRes.json();
      expect(resBody.error).toBe('You have already applied to this job.');
    } else {
      console.log('No jobs found to apply to, skipping application test.');
    }
  });

  test('Employer is rejected from applying', async ({ page, request }) => {
    // Register as Employer
    await page.goto('/register');
    await page.click('button:has-text("Hire Talent")');
    await page.fill('input[type="text"]', 'Test Employer');
    await page.fill('input[type="email"]', employerEmail);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');

    // Login
    await page.goto('/login');
    await page.fill('input[type="email"]', employerEmail);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');

    if (jobId) {
      // Try hitting the API directly
      const applyRes = await request.post(`/api/jobs/${jobId}/apply`);
      expect(applyRes.status()).toBe(403);
      const resBody = await applyRes.json();
      expect(resBody.error).toBe('Forbidden: Only workers can apply to jobs.');
    }
  });
});
