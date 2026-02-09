import { Page, expect } from '@playwright/test';

export class CounterSelectionPage {
  constructor(private page: Page) { }

  async selectAvailableCounter() {
    // Look for any counter without "In Use" status first, otherwise use any counter
    let availableCounter = this.page.getByRole('button').filter({ hasNotText: 'In Use' }).first();

    // If no counter without "In Use", use any counter (they all work)
    const hasAvailableCounter = await availableCounter.count();
    if (hasAvailableCounter === 0) {
      availableCounter = this.page.getByRole('button').filter({ hasText: /counter \d+|pos/ }).first();
    }

    await availableCounter.click();

    // Wait for navigation to POS sell interface
    await this.page.waitForURL('**/admin/pos/sell/**');
  }

  async handleRegisterSessionDialog() {
    // Check if register session dialog appears
    const dialog = this.page.getByRole('alertdialog');
    if (await dialog.isVisible()) {
      // Click Continue to use existing session
      await this.page.getByRole('button', { name: 'Continue' }).click();
      await dialog.waitFor({ state: 'hidden' });
    }
  }

  async handleModalOverlays() {
    // Handle any blocking modal overlays
    const modalOverlay = this.page.locator('div.fixed.top-0.z-\\[60\\]');
    if (await modalOverlay.isVisible()) {
      // Wait for overlay to disappear or dismiss it
      await modalOverlay.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {
        // If overlay doesn't disappear, try pressing Escape
        return this.page.keyboard.press('Escape');
      });
    }
  }

  async verifyCounterSelection() {
    await expect(this.page.getByText('Please select a counter to start selling')).toBeVisible();
    // Verify at least one counter is available
    await expect(this.page.getByRole('button').filter({ hasText: 'Enter Here' }).first()).toBeVisible();
  }

  async verifyPOSInterface() {
    await expect(this.page).toHaveTitle('Sell | FitnFi');
    await expect(this.page.getByRole('heading', { level: 1 }).filter({ hasText: 'Point of Sale' })).toBeVisible();
    await expect(this.page.getByText(/Opened Counter:/)).toBeVisible();
  }
}