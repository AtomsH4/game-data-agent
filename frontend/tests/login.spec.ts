import { test, expect } from '@playwright/test';

test.describe('Login Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('should display login form elements', async ({ page }) => {
    // Check that the page title is displayed
    await expect(page.getByText('AI Decision Platform')).toBeVisible();

    // Check that username input exists
    await expect(page.getByTestId('username-input')).toBeVisible();

    // Check that password input exists
    await expect(page.getByTestId('password-input')).toBeVisible();

    // Check that login button exists
    await expect(page.getByTestId('login-button')).toBeVisible();
  });

  test('should show validation error when submitting empty form', async ({ page }) => {
    // Click login button without entering credentials
    await page.getByTestId('login-button').click();

    // Check for validation error message
    await expect(page.getByTestId('error-message')).toBeVisible();
    await expect(page.getByText('Please enter both username and password')).toBeVisible();
  });

  test('should show error message with invalid credentials', async ({ page }) => {
    // Enter invalid credentials
    await page.getByTestId('username-input').fill('invaliduser');
    await page.getByTestId('password-input').fill('wrongpassword');

    // Click login button
    await page.getByTestId('login-button').click();

    // Wait for error message
    await expect(page.getByTestId('error-message')).toBeVisible();
    await expect(page.getByText('Invalid username or password')).toBeVisible();
  });

  test('should redirect to dashboard with valid credentials', async ({ page }) => {
    // Enter valid credentials
    await page.getByTestId('username-input').fill('admin');
    await page.getByTestId('password-input').fill('admin123');

    // Click login button
    await page.getByTestId('login-button').click();

    // Wait for navigation to dashboard (query page)
    await expect(page).toHaveURL('/query');

    // Verify user is logged in by checking localStorage
    const token = await page.evaluate(() => localStorage.getItem('auth_token'));
    expect(token).toBeTruthy();
    expect(token).toContain('mock_token_admin');
  });

  test('should allow login with user credentials', async ({ page }) => {
    // Enter valid user credentials
    await page.getByTestId('username-input').fill('user');
    await page.getByTestId('password-input').fill('user123');

    // Click login button
    await page.getByTestId('login-button').click();

    // Wait for navigation
    await expect(page).toHaveURL('/query');

    // Verify user data is stored
    const user = await page.evaluate(() => localStorage.getItem('user'));
    expect(user).toBeTruthy();
    expect(user).toContain('Test User');
  });
});
