import { Page, expect } from '@playwright/test';
import { CheckoutPage } from '../pages/CheckoutPage';
import { CartPage } from '../pages/CartPage';

export class PaymentHelper {
  constructor(private page: Page) {}

  async processPayment(method: string = 'cash', amount: string = '8104') {
    const checkoutPage = new CheckoutPage(this.page);
    const cartPage = new CartPage(this.page);
    
    // Proceed to checkout
    await cartPage.proceedToCheckout();
    await checkoutPage.verifyCheckoutPage();
    
    // Select payment method
    await checkoutPage.selectPaymentMethod(method);
    
    // Enter payment amount
    await checkoutPage.enterPaymentAmount(amount);
    
    // Complete checkout
    await checkoutPage.completeCheckout();
    
    // Verify payment success
    await checkoutPage.verifyPaymentSuccess();
  }

  async processCashPayment(exactAmount: string) {
    const checkoutPage = new CheckoutPage(this.page);
    
    await checkoutPage.selectPaymentMethod('cash');
    await checkoutPage.enterPaymentAmount(exactAmount);
    await checkoutPage.completeCheckout();
    
    return await checkoutPage.getPaymentNumber();
  }

  async processCreditCardPayment(amount: string) {
    const checkoutPage = new CheckoutPage(this.page);
    
    await checkoutPage.selectPaymentMethod('credit card');
    await checkoutPage.enterPaymentAmount(amount);
    // Note: Credit card processing might require additional steps
    await checkoutPage.completeCheckout();
    
    return await checkoutPage.getPaymentNumber();
  }

  async processBankTransferPayment(amount: string) {
    const checkoutPage = new CheckoutPage(this.page);
    
    await checkoutPage.selectPaymentMethod('bank transfer');
    await checkoutPage.enterPaymentAmount(amount);
    await checkoutPage.completeCheckout();
    
    return await checkoutPage.getPaymentNumber();
  }

  async verifyPaymentMethodsAvailable() {
    const checkoutPage = new CheckoutPage(this.page);
    await checkoutPage.verifyPaymentMethods();
  }

  async validateCheckoutSummary(
    customerName: string,
    itemCount: number, 
    totalAmount: string
  ) {
    const checkoutPage = new CheckoutPage(this.page);
    
    await checkoutPage.verifyCustomerInformation(customerName, 'okasha9@yopmail.com');
    await checkoutPage.verifyOrderSummary(itemCount, totalAmount);
  }

  async verifyPostPaymentActions() {
    const checkoutPage = new CheckoutPage(this.page);
    
    await checkoutPage.verifyReceiptCreated();
    await checkoutPage.verifyFacilityBooked();
    await checkoutPage.verifyPostCheckoutActions();
  }

  async splitPayment(payments: Array<{method: string, amount: string}>) {
    // For testing split payments across multiple methods
    const checkoutPage = new CheckoutPage(this.page);
    
    for (const payment of payments) {
      await checkoutPage.selectPaymentMethod(payment.method);
      await checkoutPage.enterPaymentAmount(payment.amount);
    }
    
    await checkoutPage.completeCheckout();
    return await checkoutPage.getPaymentNumber();
  }

  async simulatePaymentFailure() {
    // This would simulate network interruption or payment failure scenarios
    await this.page.route('**/api/payments/**', route => route.abort());
  }

  async restorePaymentRoutes() {
    await this.page.unroute('**/api/payments/**');
  }
}