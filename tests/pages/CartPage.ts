import { Page, expect } from '@playwright/test';

export class CartPage {
  constructor(private page: Page) {}

  async getCartTotal(): Promise<string> {
    const totalElement = this.page.getByText('Total').locator('..').getByText(/Rs \d+,?\d*\.\d+/);
    return await totalElement.textContent() || '';
  }

  async getCartSubtotal(): Promise<string> {
    const subtotalElement = this.page.getByText('Subtotal').locator('..').getByText(/Rs \d+,?\d*\.\d+/);
    return await subtotalElement.textContent() || '';
  }

  async getCartNetPrice(): Promise<string> {
    const netPriceElement = this.page.getByText('Net price').locator('..').getByText(/Rs \d+,?\d*\.\d+/);
    return await netPriceElement.textContent() || '';
  }

  async getCartTax(): Promise<string> {
    const taxElement = this.page.getByText('Tax').locator('..').getByText(/Rs \d+,?\d*\.\d+/);
    return await taxElement.textContent() || '';
  }

  async verifyCartContainsItem(itemName: string, price: string) {
    await expect(this.page.getByText(itemName)).toBeVisible();
    await expect(this.page.getByText(price)).toBeVisible();
  }

  async verifyCartTotal(expectedTotal: string) {
    const total = await this.getCartTotal();
    expect(total).toContain(expectedTotal);
  }

  async verifyCartItemCount(expectedCount: number) {
    // Count visible cart items (excluding price/tax display elements)
    const cartItems = this.page.locator('[class*="cart"] [class*="item"], .cart-item, [data-testid*="cart-item"]').or(
      this.page.getByText(/membership|Event|product|slots/).filter({ has: this.page.getByText(/Rs \d/) })
    );
    await expect(cartItems).toHaveCount(expectedCount);
  }

  async removeItemFromCart(itemName: string) {
    const removeButton = this.page.getByText(itemName).locator('..').getByRole('button', { name: '' }).first();
    if (await removeButton.isVisible()) {
      await removeButton.click();
    }
  }

  async updateItemQuantity(itemName: string, quantity: number) {
    const itemRow = this.page.getByText(itemName).locator('..');
    const quantityInput = itemRow.locator('input[type="number"], [role="spinbutton"]').first();
    
    if (await quantityInput.isVisible()) {
      await quantityInput.fill(quantity.toString());
    }
  }

  async proceedToCheckout() {
    await this.page.getByRole('button', { name: 'Checkout' }).click();
  }
}