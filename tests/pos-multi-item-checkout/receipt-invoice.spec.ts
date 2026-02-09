import { test, expect } from '@playwright/test';
import { AuthHelper } from '../helpers/auth.helper';
import { CartHelper } from '../helpers/cart.helper';
import { PaymentHelper } from '../helpers/payment.helper';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ReceiptPage } from '../pages/ReceiptPage';

test.describe('POS Receipt and Invoice Generation', () => {
  let authHelper: AuthHelper;
  let cartHelper: CartHelper;
  let paymentHelper: PaymentHelper;
  let checkoutPage: CheckoutPage;
  let receiptPage: ReceiptPage;

  test.beforeEach(async ({ page }) => {
    authHelper = new AuthHelper(page);
    cartHelper = new CartHelper(page);
    paymentHelper = new PaymentHelper(page);
    checkoutPage = new CheckoutPage(page);
    receiptPage = new ReceiptPage(page);
    
    // Setup: Complete transaction for receipt testing
    await authHelper.loginAndNavigateToPOS();
    await cartHelper.setupCustomerAndCart();
    await cartHelper.addMembershipToCart('membership 1');
  });

  test('Complete transaction and verify receipt generation', async ({ page }) => {
    await test.step('Complete payment process', async () => {
      const paymentNumber = await paymentHelper.processCashPayment('5000');
      
      // Verify payment completed successfully
      await checkoutPage.verifyPaymentSuccess();
      await checkoutPage.verifyReceiptCreated();
      
      expect(paymentNumber).toContain('Payment #');
    });

    await test.step('Verify receipt generation', async () => {
      // Verify receipt is generated successfully
      await receiptPage.verifyReceiptGeneration();
      
      // Verify all purchased items are listed
      await expect(page.getByText('membership 1')).toBeVisible();
      await expect(page.getByText('Rs 5,000.00')).toBeVisible();
      
      // Verify customer information is included
      await expect(page.getByText('okasha habib')).toBeVisible();
      await expect(page.getByText('okasha9@yopmail.com')).toBeVisible();
      
      // Verify payment details are accurate
      await expect(page.getByText('cash')).toBeVisible();
      await expect(page.getByText('Rs 5,000.00')).toBeVisible();
    });
  });

  test('Verify consolidated invoice contains all item categories', async ({ page }) => {
    await test.step('Add items from all categories', async () => {
      // Add event
      await cartHelper.addEventToCart('Yoga Event');
      
      // Add product
      await cartHelper.addProductToCart('cap');
      
      // Add facility slot
      await cartHelper.addFacilitySlotToCart();
    });

    await test.step('Complete transaction', async () => {
      const paymentNumber = await paymentHelper.processCashPayment('8104');
      await checkoutPage.verifyPaymentSuccess();
      
      expect(paymentNumber).toContain('Payment #');
    });

    await test.step('Verify consolidated invoice', async () => {
      // Verify single invoice covers all purchases
      await receiptPage.verifyConsolidatedInvoice();
      
      // Verify membership, events, products, and facility slots are all included
      await expect(page.getByText('membership 1')).toBeVisible();
      await expect(page.getByText('Yoga Event')).toBeVisible();
      await expect(page.getByText('cap')).toBeVisible();
      await expect(page.getByText('swiming pool slots')).toBeVisible();
      
      // Verify tax breakdown is detailed
      await expect(page.getByText('Tax (included)')).toBeVisible();
      await expect(page.getByText('Rs 442.00')).toBeVisible(); // Tax amount
      
      // Verify payment method is documented
      await expect(page.getByText('cash')).toBeVisible();
      await expect(page.getByText('Rs 8,104.00')).toBeVisible();
    });
  });

  test('Test receipt printing functionality', async ({ page }) => {
    await test.step('Complete simple transaction', async () => {
      await paymentHelper.processCashPayment('5000');
      await checkoutPage.verifyPaymentSuccess();
    });

    await test.step('Test print receipt option', async () => {
      // Verify print receipt option is available
      const printReceiptAvailable = await receiptPage.isPrintReceiptAvailable();
      
      if (printReceiptAvailable) {
        await expect(page.getByRole('button', { name: 'Print Receipt' })).toBeVisible();
        
        // Test receipt printing functionality
        // Note: Actual printing cannot be tested in automated tests,
        // but we can verify the print dialog or action is triggered
        await page.getByRole('button', { name: 'Print Receipt' }).click();
        
        // Receipt formatting should be proper
        await receiptPage.verifyReceiptFormatting();
        
        // All transaction details should be included
        await expect(page.getByText('membership 1')).toBeVisible();
        await expect(page.getByText('okasha habib')).toBeVisible();
        await expect(page.getByText('Rs 5,000.00')).toBeVisible();
      }
    });
  });

  test('Verify transaction logging and record keeping', async ({ page }) => {
    await test.step('Complete transaction with multiple items', async () => {
      await cartHelper.addEventToCart('Cricket League');
      await cartHelper.addProductToCart('cap');
      
      const paymentNumber = await paymentHelper.processCashPayment('6600');
      await checkoutPage.verifyPaymentSuccess();
      
      // Extract transaction ID for verification
      const transactionId = paymentNumber.replace('Payment #', '');
      expect(transactionId).toBeTruthy();
    });

    await test.step('Verify transaction logging', async () => {
      // Verify transaction is logged with unique ID
      await expect(page.getByText(/Payment #\d+/)).toBeVisible();
      
      const paymentNumber = await checkoutPage.getPaymentNumber();
      await receiptPage.verifyTransactionLogging(paymentNumber);
    });

    await test.step('Verify item statuses are updated', async () => {
      // Verify all item statuses are updated (sold, booked, activated)
      await receiptPage.verifyItemStatuses();
      
      // For facility slots, booking confirmation should be visible
      await expect(page.getByText(/booked|confirmed/i)).toBeVisible();
      
      // Audit trail should be maintained
      await expect(page.getByText(/Receipt created successfully/)).toBeVisible();
    });

    await test.step('Verify comprehensive record keeping', async () => {
      // All transaction details should be preserved
      await expect(page.getByText('membership 1')).toBeVisible();
      await expect(page.getByText('Cricket League')).toBeVisible();
      await expect(page.getByText('cap')).toBeVisible();
      
      // Financial details should be recorded
      await expect(page.getByText('Rs 6,600.00')).toBeVisible(); // Total
      await expect(page.getByText('cash')).toBeVisible(); // Payment method
      
      // Customer association should be maintained
      await expect(page.getByText('okasha habib')).toBeVisible();
      
      // Tax calculations should be preserved
      await expect(page.getByText(/Tax.*included/)).toBeVisible();
    });
  });

  test('Verify receipt content accuracy and completeness', async ({ page }) => {
    await test.step('Create comprehensive transaction', async () => {
      await cartHelper.addEventToCart('Yoga Event');
      await cartHelper.addFacilitySlotToCart();
      
      const paymentNumber = await paymentHelper.processCashPayment('6504');
      await checkoutPage.verifyReceiptCreated();
      
      expect(paymentNumber).toContain('Payment #');
    });

    await test.step('Verify receipt accuracy', async () => {
      // Verify receipt contains all required elements
      await receiptPage.verifyReceiptDetails(
        'okasha habib',
        'Rs 6,504.00',
        'cash'
      );
      
      // Verify itemized breakdown
      await expect(page.getByText('membership 1')).toBeVisible();
      await expect(page.getByText('Yoga Event')).toBeVisible();
      await expect(page.getByText('swiming pool slots')).toBeVisible();
      
      // Verify pricing accuracy
      await expect(page.getByText('Rs 5,000.00')).toBeVisible(); // Membership
      await expect(page.getByText('Rs 4.00')).toBeVisible(); // Event
      await expect(page.getByText('Rs 1,500.00')).toBeVisible(); // Facility
      
      // Verify date and time information
      await expect(page.getByText('05-Feb-2026 09:00-11:30')).toBeVisible();
      
      // Verify tax calculations
      await expect(page.getByText(/Tax.*\d+\.\d+/)).toBeVisible();
    });
  });
});