import { test, expect } from '@playwright/test';

test.describe('Jobs & Applications', () => {
  test('Public users can view the job board', async ({ page }) => {
    await page.goto('/jobs');
    
    // Check if the page loaded
    await expect(page.locator('h1:has-text("Find Your Next Remote Job")')).toBeVisible();
    
    // Check search inputs exist
    await expect(page.locator('input[placeholder*="Job title"]')).toBeVisible();
    await expect(page.locator('select')).toHaveCount(1); // Assuming a timezone or role select exists
  });

  test('Job cards display correctly', async ({ page }) => {
    await page.goto('/jobs');
    
    // Just verify the list container renders
    const jobCards = page.locator('.grid');
    await expect(jobCards).toBeVisible();
  });
});
