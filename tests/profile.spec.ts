import { test, expect } from '@playwright/test';

test.describe('Worker Profile Flow', () => {
  const randomEmail = `worker_${Math.floor(Math.random() * 100000)}@example.com`;
  const password = 'Password123';

  test.beforeEach(async ({ page }) => {
    // 1. Sign up as a worker first
    await page.goto('/register');
    await page.click('button:has-text("Find Work")');
    await page.fill('input[type="text"]', 'Profile Tester');
    await page.fill('input[type="email"]', randomEmail);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');

    // Skip verification flow (if handled gracefully or mocked)
    // Log in directly
    await page.goto('/login');
    await page.fill('input[type="email"]', randomEmail);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');

    await page.waitForURL('/dashboard');
  });

  test('Can edit base profile and add relations', async ({ page }) => {
    // Navigate to profile
    await page.goto('/dashboard/talent');

    // Edit base profile
    await page.fill('textarea[name="bio"]', 'Experienced React Developer');
    await page.selectOption('select[name="careerLevel"]', 'SENIOR');
    await page.fill('input[name="expectedSalaryMin"]', '3000');
    await page.fill('input[name="expectedSalaryMax"]', '5000');
    
    // Save base profile
    await page.click('button:has-text("Save Base Profile")');
    await expect(page.locator('text=Base Profile updated successfully!')).toBeVisible();

    // Add Skill
    await page.fill('input[name="skillName"]', 'Next.js');
    await page.click('button:has-text("Add a skill")'); // Wait, the button has a plus icon, let's use the form submit
    await page.keyboard.press('Enter');
    
    await expect(page.locator('span', { hasText: 'Next.js' })).toBeVisible();

    // Add Language
    await page.fill('input[name="language"]', 'Spanish');
    await page.selectOption('select[name="proficiency"]', 'Fluent');
    await page.locator('form').filter({ hasText: 'Language' }).locator('button[type="submit"]').click();
    
    await expect(page.locator('text=Spanish')).toBeVisible();

    // Add Employment History
    await page.fill('input[name="companyName"]', 'Tech Corp');
    await page.fill('input[name="roleTitle"]', 'Frontend Eng');
    await page.fill('input[name="startDate"]', '2020-01-01');
    await page.click('button:has-text("Add Entry")');

    await expect(page.locator('h4', { hasText: 'Frontend Eng at Tech Corp' })).toBeVisible();

    // Refresh and verify data persists
    await page.reload();
    await expect(page.locator('textarea[name="bio"]')).toHaveValue('Experienced React Developer');
    await expect(page.locator('select[name="careerLevel"]')).toHaveValue('SENIOR');
    await expect(page.locator('input[name="expectedSalaryMin"]')).toHaveValue('3000');
    await expect(page.locator('span', { hasText: 'Next.js' })).toBeVisible();
    await expect(page.locator('h4', { hasText: 'Frontend Eng at Tech Corp' })).toBeVisible();
  });
});
