import { Page, expect } from '@playwright/test';

export class CheckoutPage {
  constructor(private page: Page) {}

  async verifyCheckoutPage() {
    await expect(this.page.getByRole('heading', { name: 'Checkout' })).toBeVisible();
    await expect(this.page.getByText('Customer Information')).toBeVisible();
    await expect(this.page.getByText('Order Summary')).toBeVisible();
  }

  async verifyCustomerInformation(customerName: string, email: string) {
    await expect(this.page.getByText(`Name: ${customerName}`)).toBeVisible();
    await expect(this.page.getByText(`Email: ${email}`)).toBeVisible();
  }

  async verifyOrderSummary(itemCount: number, totalAmount: string) {
    await expect(this.page.getByText(`${itemCount} Items`)).toBeVisible();
    await expect(this.page.getByText(totalAmount)).toBeVisible();
  }

  async verifyOrderItem(itemName: string, quantity: string, price: string) {
    await expect(this.page.getByText(itemName)).toBeVisible();
    await expect(this.page.getByText(`Quantity: ${quantity}`)).toBeVisible();
    await expect(this.page.getByText(price)).toBeVisible();
  }

  async verifyTaxBreakdown(netPrice: string, discount: string, subtotal: string, tax: string) {
    await expect(this.page.getByText('Net price').locator('..').getByText(netPrice)).toBeVisible();
    await expect(this.page.getByText('Discount').locator('..').getByText(discount)).toBeVisible();
    await expect(this.page.getByText('Subtotal').locator('..').getByText(subtotal)).toBeVisible();
    await expect(this.page.getByText('Tax').locator('..').getByText(tax)).toBeVisible();
  }

  async selectPaymentMethod(method: string) {
    await this.page.getByRole('button', { name: method }).click();
  }

  async verifyPaymentMethods() {
    await expect(this.page.getByRole('button', { name: 'cash' })).toBeVisible();
    await expect(this.page.getByRole('button', { name: 'credit card' })).toBeVisible();
    await expect(this.page.getByRole('button', { name: 'bank transfer' })).toBeVisible();
  }

  async enterPaymentAmount(amount: string) {
    // Check if payment dialog appears
    const paymentDialog = this.page.getByRole('dialog').filter({ hasText: 'Amount to Pay' });
    if (await paymentDialog.isVisible()) {
      // Use quick payment button if available
      const quickPayButton = this.page.getByRole('button', { name: `Rs ${amount}` });
      if (await quickPayButton.isVisible()) {
        await quickPayButton.click();
      } else {
        // Enter amount manually
        await this.page.getByRole('spinbutton').fill(amount);
      }
    }
  }

  async completeCheckout() {
    await this.page.getByRole('button', { name: 'Complete Checkout' }).click();
  }

  async verifyPaymentSuccess() {
    await expect(this.page.getByText(/Payment.*recorded successfully/)).toBeVisible();
  }

  async verifyReceiptCreated() {
    await expect(this.page.getByText(/Receipt created successfully/)).toBeVisible();
  }

  async verifyFacilityBooked() {
    await expect(this.page.getByText(/Facility slot has been booked/)).toBeVisible();
  }

  async getPaymentNumber(): Promise<string> {
    const paymentText = await this.page.getByText(/Payment #\d+/).textContent();
    return paymentText || '';
  }

  // Post-checkout actions
  async printReceipt() {
    await this.page.getByRole('button', { name: 'Print Receipt' }).click();
  }

  async assignMemberships() {
    await this.page.getByRole('button', { name: 'Assign Memberships' }).click();
  }

  async goBack() {
    await this.page.getByRole('button', { name: 'Back' }).click();
  }

  async verifyPostCheckoutActions() {
    await expect(this.page.getByRole('button', { name: 'Print Receipt' })).toBeVisible();
    await expect(this.page.getByRole('button', { name: 'Assign Memberships' })).toBeVisible();
    await expect(this.page.getByRole('button', { name: 'Back' })).toBeVisible();
  }
}