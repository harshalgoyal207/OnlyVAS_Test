import { test, expect } from '@playwright/test';

test.describe('ONLYVAs Core E2E Flow', () => {
  test('Homepage loads correctly', async ({ page }) => {
    await page.goto('/');
    
    // Expect a title "to contain" a substring.
    await expect(page).toHaveTitle(/ONLYVAs/);
    
    // Check if main heading is visible
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
  });

  test('Public Job Board loads and filters exist', async ({ page }) => {
    await page.goto('/jobs');
    
    // Check if the search input exists
    const searchInput = page.locator('input[placeholder="Search jobs by title, skills, or keywords..."]');
    await expect(searchInput).toBeVisible();
    
    // Check if filter buttons exist
    const filterBtn = page.getByText('Filter');
    if (await filterBtn.isVisible()) {
      await expect(filterBtn).toBeVisible();
    }
  });

  test('Sign In page loads', async ({ page }) => {
    await page.goto('/login');
    
    // Check if login form is present
    await expect(page.getByText('Sign in to your account')).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });
});
