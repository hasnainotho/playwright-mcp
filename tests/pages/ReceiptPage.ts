import { Page, expect } from '@playwright/test';

export class ReceiptPage {
  constructor(private page: Page) {}

  async verifyReceiptGeneration() {
    await expect(this.page.getByText(/Receipt created successfully/)).toBeVisible();
  }

  async verifyConsolidatedInvoice() {
    // Verify single invoice contains all item types
    await expect(this.page.getByText('membership')).toBeVisible();
    await expect(this.page.getByText('Event')).toBeVisible();
    await expect(this.page.getByText('cap')).toBeVisible(); // Product
    await expect(this.page.getByText('slots')).toBeVisible(); // Facility
  }

  async verifyReceiptDetails(customerName: string, totalAmount: string, paymentMethod: string) {
    await expect(this.page.getByText(customerName)).toBeVisible();
    await expect(this.page.getByText(totalAmount)).toBeVisible();
    await expect(this.page.getByText(paymentMethod)).toBeVisible();
  }

  async verifyTransactionLogging(paymentNumber: string) {
    await expect(this.page.getByText(paymentNumber)).toBeVisible();
  }

  async verifyItemStatuses() {
    // Verify that items show appropriate statuses after purchase
    // This might require navigation to different sections to verify bookings/activations
    
    // Facility booking confirmation should be visible
    await expect(this.page.getByText(/booked/)).toBeVisible();
  }

  async isPrintReceiptAvailable(): Promise<boolean> {
    const printButton = this.page.getByRole('button', { name: 'Print Receipt' });
    return await printButton.isVisible();
  }

  async verifyReceiptFormatting() {
    // Verify receipt contains proper formatting and all necessary details
    await expect(this.page.getByText('Customer Information')).toBeVisible();
    await expect(this.page.getByText('Order Summary')).toBeVisible();
    await expect(this.page.getByText('Payment Method')).toBeVisible();
  }

  async verifyAuditTrail(transactionId: string) {
    // Verify transaction appears in audit trail/logging system
    await expect(this.page.getByText(transactionId)).toBeVisible();
  }
}