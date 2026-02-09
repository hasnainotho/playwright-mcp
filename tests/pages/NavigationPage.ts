import { Page, expect } from '@playwright/test';

export class NavigationPage {
  constructor(private page: Page) {}

  async navigateToPOS() {
    // Click on Point of Sale option in sidebar
    await this.page.getByRole('button', { name: 'Point of Sale' }).click();
    
    // Wait for navigation to counter selection
    await this.page.waitForURL('**/counter-selection');
  }

  async verifyDashboardNavigation() {
    await expect(this.page.getByText('Point of Sale')).toBeVisible();
    await expect(this.page.getByText('Dashboard')).toBeVisible();
  }

  async verifyCounterSelectionPage() {
    await expect(this.page).toHaveTitle('Counter Management | FitnFi');
    await expect(this.page.getByText('Please select a counter to start selling')).toBeVisible();
  }
}