import { Page, expect } from '@playwright/test';
import { POSPage } from '../pages/POSPage';
import { CartPage } from '../pages/CartPage';

export class CartHelper {
  constructor(private page: Page) { }

  async setupCustomerAndCart(customerName: string = 'okasha habib') {
    const posPage = new POSPage(this.page);

    // Select customer
    await posPage.selectCustomer(customerName);
    await posPage.verifyCustomerSelected(customerName);
  }

  async addMembershipToCart(membershipName: string = 'membership 1') {
    const posPage = new POSPage(this.page);

    await posPage.navigateToMemberships();
    await posPage.addMembership(membershipName);
    await posPage.verifyItemInCart(membershipName);
  }

  async addEventToCart(eventName: string) {
    const posPage = new POSPage(this.page);

    await posPage.navigateToEvents();
    await posPage.addEvent(eventName);
    await posPage.verifyItemInCart(eventName);
  }

  async addProductToCart(productName: string = 'cap') {
    const posPage = new POSPage(this.page);

    await posPage.navigateToProducts();
    await posPage.addProduct(productName);
    await posPage.verifyItemInCart(productName);
  }

  async addFacilitySlotToCart(
    facilityName: string = 'swiming pool slots',
    date: string = '5',
    timeSlot: string = '09:00 - 11:30'
  ) {
    const posPage = new POSPage(this.page);

    await posPage.navigateToFacilitySlots();
    await posPage.selectFacility(facilityName);
    await posPage.selectTimeSlot(date, timeSlot);
    await posPage.addFacilitySlotToCart();

    // Verify facility slot added
    await expect(this.page.getByText(facilityName)).toBeVisible();
  }

  async createMultiItemCart() {
    // Add membership
    await this.addMembershipToCart('membership 1');

    // Add events
    await this.addEventToCart('Yoga Event');
    await this.addEventToCart('Cricket League');

    // Add product
    await this.addProductToCart('cap');

    // Add facility slot
    await this.addFacilitySlotToCart();
  }

  async verifyCartTotals(expectedNetPrice: string, expectedTotal: string, expectedTax: string) {
    const cartPage = new CartPage(this.page);

    await cartPage.verifyCartTotal(expectedTotal);

    const netPrice = await cartPage.getCartNetPrice();
    const tax = await cartPage.getCartTax();

    expect(netPrice).toContain(expectedNetPrice);
    expect(tax).toContain(expectedTax);
  }

  async clearCart() {
    // This method would clear all items from cart if the UI supports it
    // Implementation depends on available UI controls
  }

  async getCartItemCount(): Promise<number> {
    const cartPage = new CartPage(this.page);
    // Look for cart items with more flexible pattern
    const cartItems = this.page.getByText(/slots|membership|Event|product/).filter({
      has: this.page.getByText(/Rs \d+[,.]?\d*\.?\d{0,2}/)
    });
    return await cartItems.count();
  }
}