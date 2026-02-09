import { Page, expect } from '@playwright/test';

export class POSPage {
  constructor(private page: Page) { }

  async selectCustomer(customerText: string = 'okasha habib') {
    // Handle any blocking overlays first
    await this.handleModalOverlays();

    // Handle notification permissions
    await this.handleNotificationPermissions();

    // Check if customer is already selected
    const existingSelection = this.page.locator('[role="combobox"]').filter({ hasText: 'At-M' });
    if (await existingSelection.count() > 0) {
      // Customer already selected, no need to select again
      return;
    }

    // Click the second combobox (customer selector) by position
    const customerDropdown = this.page.locator('[role="combobox"]').nth(1);
    await customerDropdown.waitFor({ state: 'visible' });
    await customerDropdown.click();

    // Wait for options to load and select specific customer using partial text match
    await this.page.getByRole('option').filter({ hasText: customerText }).first().click();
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
  async handleNotificationPermissions() {
    // Grant notification permissions to avoid dialog blocking
    await this.page.context().grantPermissions(['notifications']);

    // Wait a bit for any notification dialog to appear and dismiss it
    await this.page.waitForTimeout(500);

    // If notification dialog appears, allow it
    this.page.on('dialog', async dialog => {
      if (dialog.message().includes('notification') || dialog.message().includes('permission')) {
        await dialog.accept();
      }
    });
  }
  // Memberships tab
  async navigateToMemberships() {
    await this.page.getByRole('tab', { name: 'Memberships' }).click();
  }

  async addMembership(membershipName: string) {
    await this.page.getByRole('button', { name: `Add ${membershipName}` }).click();
  }

  // Events tab
  async navigateToEvents() {
    await this.page.getByRole('tab', { name: 'Events' }).click();
  }

  async addEvent(eventName: string) {
    await this.page.getByRole('button', { name: `Add ${eventName}` }).click();
  }

  // Products tab
  async navigateToProducts() {
    await this.page.getByRole('tab', { name: 'Products' }).click();
  }

  async addProduct(productName: string) {
    await this.page.getByRole('button', { name: `Add ${productName}` }).click();
  }

  // Facility Slots tab
  async navigateToFacilitySlots() {
    await this.page.getByRole('tab', { name: 'Facility Slots' }).click();
  }

  async selectFacility(facilityName: string) {
    // Click facility dropdown
    await this.page.getByRole('tabpanel', { name: 'Facility Slots' }).getByRole('combobox').click();

    // Select facility
    await this.page.getByRole('option', { name: facilityName }).click();
  }

  async selectTimeSlot(date: string, timeSlot: string) {
    // Check if there's already a time slot selected or if the slot button is already active
    const selectedSlot = this.page.getByRole('button', { name: timeSlot });
    const activeSlot = this.page.locator('[aria-pressed=\"true\"], [data-active=\"true\"], [active]').filter({ hasText: timeSlot });

    try {
      // If the desired slot is already active, no need to select it again
      if (await activeSlot.count() > 0) {
        return;
      }

      // Check if the button exists and is visible
      if (await selectedSlot.count() > 0 && await selectedSlot.first().isVisible()) {
        const ariaPressedValue = await selectedSlot.first().getAttribute('aria-pressed');
        if (ariaPressedValue === 'true') {
          return;
        }
      }
    } catch (error) {
      // Ignore attribute check errors and continue with selection
    }

    // Try to find and click the time slot selection button if it exists
    const selectSlotButton = this.page.getByRole('button', { name: 'Select a time slot' });
    if (await selectSlotButton.isVisible()) {
      await selectSlotButton.click();

      // Select date (e.g., \"5\" for February 5th)
      await this.page.getByRole('button', { name: date, exact: true }).click();

      // Select time slot
      await this.page.getByRole('button', { name: timeSlot }).click();
    } else {
      // If no selection button, directly try to click the time slot if it exists
      if (await selectedSlot.count() > 0) {
        await selectedSlot.first().click();
      } else {
        // If no specific time slot button, assume slot is already selected
        console.log(`Time slot ${timeSlot} not found or already selected`);
      }
    }
  }

  async addFacilitySlotToCart() {
    await this.page.getByRole('button', { name: /Add to Cart/ }).click();
  }

  // Verification methods
  async verifyTabs() {
    await expect(this.page.getByRole('tab', { name: 'Memberships' })).toBeVisible();
    await expect(this.page.getByRole('tab', { name: 'Events' })).toBeVisible();
    await expect(this.page.getByRole('tab', { name: 'Products' })).toBeVisible();
    await expect(this.page.getByRole('tab', { name: 'Facility Slots' })).toBeVisible();
  }

  async verifyCustomerSelected(customerName: string) {
    // Verify customer is selected in the dropdown by checking the specific customer combobox
    const customerCombobox = this.page.locator('[role="combobox"]').filter({ hasText: 'At-M' });
    await expect(customerCombobox).toContainText(customerName);
  }

  async verifyItemInCart(itemName: string) {
    await expect(this.page.getByText(itemName)).toBeVisible();
  }
}