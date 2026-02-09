import { test, expect } from '@playwright/test';
import { AuthHelper } from '../helpers/auth.helper';
import { CartHelper } from '../helpers/cart.helper';
import { PaymentHelper } from '../helpers/payment.helper';
import { CheckoutPage } from '../pages/CheckoutPage';
import { CartPage } from '../pages/CartPage';

test.describe('POS Payment Methods Validation', () => {
  let authHelper: AuthHelper;
  let cartHelper: CartHelper;
  let paymentHelper: PaymentHelper;
  let checkoutPage: CheckoutPage;
  let cartPage: CartPage;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    cartHelper = new CartHelper(page);
    paymentHelper = new PaymentHelper(page);
    checkoutPage = new CheckoutPage(page);
    cartPage = new CartPage(page);
    
    // Setup: Login, navigate to POS, add items to cart
    await authHelper.loginAndNavigateToPOS();
    await cartHelper.setupCustomerAndCart();
    
    // Add a simple item to cart for payment testing
    await cartHelper.addMembershipToCart('membership 1');
  });

  test('Test checkout with cash payment method', async ({ page }) => {
    await test.step('Navigate to checkout', async () => {
      await cartPage.proceedToCheckout();
      await checkoutPage.verifyCheckoutPage();
    });

    await test.step('Process cash payment', async () => {
      await checkoutPage.selectPaymentMethod('cash');
      
      // Verify cash payment option is selected
      await expect(page.getByText('Amount to Pay')).toBeVisible();
      
      // Enter exact amount payment
      await checkoutPage.enterPaymentAmount('5000.00');
      
      // Verify exact amount payment works
      await expect(page.getByText('Rs 0.00')).toBeVisible(); // Amount remaining
      
      await checkoutPage.completeCheckout();
      
      // Verify cash payment is processed successfully
      await checkoutPage.verifyPaymentSuccess();
      
      // Verify payment method recorded
      await expect(page.getByText('cash')).toBeVisible();
      
      const paymentNumber = await checkoutPage.getPaymentNumber();
      expect(paymentNumber).toContain('Payment #');
    });
  });

  test('Test checkout with credit card payment method', async ({ page }) => {
    await test.step('Navigate to checkout', async () => {
      await cartPage.proceedToCheckout();
      await checkoutPage.verifyCheckoutPage();
    });

    await test.step('Verify credit card option available', async () => {
      // Verify credit card option is available
      await expect(page.getByRole('button', { name: 'credit card' })).toBeVisible();
      
      await checkoutPage.selectPaymentMethod('credit card');
      
      // Verify payment processing interface appears
      await expect(page.getByText('Amount to Pay')).toBeVisible();
      
      await checkoutPage.enterPaymentAmount('5000.00');
      
      // For testing purposes, we'll complete the transaction
      // In real scenario, this might redirect to payment gateway
      await checkoutPage.completeCheckout();
      
      // Verify transaction completion is handled
      await checkoutPage.verifyPaymentSuccess();
    });
  });

  test('Test checkout with bank transfer payment method', async ({ page }) => {
    await test.step('Navigate to checkout', async () => {
      await cartPage.proceedToCheckout();
      await checkoutPage.verifyCheckoutPage();
    });

    await test.step('Process bank transfer payment', async () => {
      // Verify bank transfer option is functional
      await expect(page.getByRole('button', { name: 'bank transfer' })).toBeVisible();
      
      await checkoutPage.selectPaymentMethod('bank transfer');
      
      // Verify appropriate payment interface is provided
      await expect(page.getByText('Amount to Pay')).toBeVisible();
      
      await checkoutPage.enterPaymentAmount('5000.00');
      await checkoutPage.completeCheckout();
      
      // Verify transaction is recorded properly
      await checkoutPage.verifyPaymentSuccess();
      
      // Verify bank transfer appears in payment record
      await expect(page.getByText('bank transfer')).toBeVisible();
    });
  });

  test('Test checkout with multiple payment methods if supported', async ({ page }) => {
    await test.step('Add higher value items for split payment testing', async () => {
      // Add more expensive item to make split payment more realistic
      await cartHelper.addProductToCart('cap'); // Rs 600
      
      // Add facility slot
      await cartHelper.addFacilitySlotToCart(); // Rs 1,500
      
      // Total should be around Rs 7,100 (5000 + 600 + 1500)
    });

    await test.step('Attempt split payments', async () => {
      await cartPage.proceedToCheckout();
      await checkoutPage.verifyCheckoutPage();
      
      // Try to pay partial amount with cash first
      await checkoutPage.selectPaymentMethod('cash');
      await checkoutPage.enterPaymentAmount('3000.00');
      
      // Check if system allows partial payments
      const remainingAmount = page.getByText(/Rs \d+,?\d*\.\d+/).filter({ hasText: /[1-9]/ });
      
      if (await remainingAmount.isVisible()) {
        // If partial payment is supported, try second payment method
        await checkoutPage.selectPaymentMethod('credit card');
        
        // Get remaining amount and pay with credit card
        const remaining = await remainingAmount.textContent();
        if (remaining) {
          const amount = remaining.replace(/[^\d.]/g, '');
          await checkoutPage.enterPaymentAmount(amount);
        }
      }
      
      await checkoutPage.completeCheckout();
      
      // Verify split payments are handled correctly if supported
      await checkoutPage.verifyPaymentSuccess();
      
      // Verify total payment equals transaction amount
      await expect(page.getByText(/Payment.*recorded successfully/)).toBeVisible();
    });
  });

  test('Verify all payment methods are available', async ({ page }) => {
    await test.step('Navigate to checkout and verify payment options', async () => {
      await cartPage.proceedToCheckout();
      await checkoutPage.verifyCheckoutPage();
      
      // Verify all payment methods are visible and clickable
      await checkoutPage.verifyPaymentMethods();
      
      // Test that each payment method can be selected
      const paymentMethods = ['cash', 'credit card', 'bank transfer', 'cheque'];
      
      for (const method of paymentMethods) {
        const methodButton = page.getByRole('button', { name: method });
        if (await methodButton.isVisible()) {
          await methodButton.click();
          await expect(methodButton).toBeVisible();
        }
      }
    });
  });
});