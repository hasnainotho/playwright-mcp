import { Page, expect } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) { }

  async navigate() {
    await this.page.goto('https://fitnfi.q-solutions.pk/');
  }

  async login(email: string, password: string) {
    // Grant notification permissions upfront
    await this.page.context().grantPermissions(['notifications']);

    // Enter email
    await this.page.getByRole('textbox', { name: 'Enter your email' }).fill(email);

    // Enter password
    await this.page.getByRole('textbox', { name: 'Enter your password' }).fill(password);

    // Click sign in
    await this.page.getByRole('button', { name: 'Sign In' }).click();

    // Wait for navigation to dashboard
    await this.page.waitForURL('**/admin/dashboard');
  }

  async verifyLoginPage() {
    await expect(this.page).toHaveTitle('Login | FitnFi');
    await expect(this.page.getByRole('textbox', { name: 'Enter your email' })).toBeVisible();
    await expect(this.page.getByRole('textbox', { name: 'Enter your password' })).toBeVisible();
    await expect(this.page.getByRole('button', { name: 'Sign In' })).toBeVisible();
  }

  async verifyDashboard() {
    await expect(this.page).toHaveTitle('Dashboard | FitnFi');
    await expect(this.page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
  }
}