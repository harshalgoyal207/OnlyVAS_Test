import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  const randomEmail = `testuser_${Math.floor(Math.random() * 100000)}@example.com`;
  const validPassword = 'Password123';

  test('User can sign up, fails duplicate, logs in, and persists session', async ({ page }) => {
    // 1. Signup Flow
    await page.goto('/register');
    
    // Select role
    await page.click('button:has-text("Find Work")'); // Select WORKER
    
    // Fill form
    await page.fill('input[type="text"]', 'Test Worker');
    await page.fill('input[type="email"]', randomEmail);
    await page.fill('input[type="password"]', validPassword);
    
    await page.click('button[type="submit"]');

    // Wait for the redirect to verify-email
    await page.waitForURL(/\/verify-email\?email=/);
    expect(page.url()).toContain('/verify-email');

    // 2. Duplicate Signup Flow (409 check)
    await page.goto('/register');
    await page.click('button:has-text("Find Work")');
    await page.fill('input[type="text"]', 'Test Worker 2');
    await page.fill('input[type="email"]', randomEmail);
    await page.fill('input[type="password"]', validPassword);
    await page.click('button[type="submit"]');

    // Should see an error about duplicate email
    await expect(page.locator('text=Email is already registered')).toBeVisible();

    // 3. Login Flow
    await page.goto('/login');
    await page.fill('input[type="email"]', randomEmail);
    await page.fill('input[type="password"]', validPassword);
    await page.click('button[type="submit"]');

    // 4. Check protected route navigation & session persistence
    await page.waitForURL('/dashboard');
    expect(page.url()).toContain('/dashboard');

    // Refresh the page
    await page.reload();
    await page.waitForURL('/dashboard'); // Should still be logged in

    // 5. Check role-based protection
    // Since we registered as a WORKER, trying to access /dashboard/employer should redirect us
    await page.goto('/dashboard/employer');
    await page.waitForURL(/\/dashboard(?!\/employer)/); // Should redirect to /dashboard
  });

  test('Wrong password rejected', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'someuser@example.com');
    await page.fill('input[type="password"]', 'WrongPassword123');
    await page.click('button[type="submit"]');

    await expect(page.locator('text=Invalid credentials')).toBeVisible();
  });

  test('Accessing protected route while logged out redirects to login', async ({ page }) => {
    await page.goto('/dashboard/worker');
    await page.waitForURL(/\/login/);
    expect(page.url()).toContain('/login');
  });
});
